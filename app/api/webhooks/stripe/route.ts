import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { stripe, billingEnabled } from "@/lib/stripe";

// Stripe webhook: the single source of truth for a user's plan.
// Never trust client-side "success" redirects — only signed events.
export async function POST(req: Request) {
  if (!billingEnabled || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Billing disabled" }, { status: 503 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(
      await req.text(),
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.mode === "subscription" && session.subscription) {
        const sub = await stripe().subscriptions.retrieve(
          String(session.subscription),
        );
        await applySubscription(sub);
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      await applySubscription(event.data.object);
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}

/**
 * Project a Stripe subscription onto the user record. Idempotent: derives
 * the plan purely from the subscription's current state, so replayed or
 * out-of-order events converge to the right answer.
 */
async function applySubscription(sub: Stripe.Subscription) {
  const customerId =
    typeof sub.customer === "string" ? sub.customer : sub.customer.id;

  const user = await prisma.user.findUnique({
    where: { stripeCustomerId: customerId },
    select: { id: true },
  });
  if (!user) {
    // Unknown customer (e.g. deleted account). Acknowledge; nothing to do.
    return;
  }

  const isActive = sub.status === "active" || sub.status === "trialing";

  // API 2025-03+ moved current_period_end onto subscription items.
  const periodEndUnix =
    sub.items?.data[0]?.current_period_end ??
    (sub as unknown as { current_period_end?: number }).current_period_end ??
    null;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      plan: isActive ? "pro" : "free",
      stripeSubId: isActive ? sub.id : null,
      stripeCurrentPeriodEnd: periodEndUnix
        ? new Date(periodEndUnix * 1000)
        : null,
    },
  });
}
