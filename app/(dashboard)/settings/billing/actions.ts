"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { stripe, billingEnabled, PRO_PRICE_ID } from "@/lib/stripe";
import { appUrl } from "@/lib/urls";

/** Ensure the user has a Stripe customer, creating one on first use. */
async function getOrCreateCustomerId(userId: string): Promise<string> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { email: true, stripeCustomerId: true },
  });
  if (user.stripeCustomerId) return user.stripeCustomerId;

  const customer = await stripe().customers.create({
    email: user.email,
    metadata: { userId },
  });
  await prisma.user.update({
    where: { id: userId },
    data: { stripeCustomerId: customer.id },
  });
  return customer.id;
}

export async function startCheckout(): Promise<void> {
  const user = await requireUser();
  if (!billingEnabled) redirect("/settings/billing");

  const customerId = await getOrCreateCustomerId(user.id);
  const session = await stripe().checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    line_items: [{ price: PRO_PRICE_ID(), quantity: 1 }],
    success_url: appUrl("/settings/billing?upgraded=1"),
    cancel_url: appUrl("/settings/billing"),
    // Belt and braces: webhook resolves the user via customer metadata too.
    subscription_data: { metadata: { userId: user.id } },
    allow_promotion_codes: true,
  });
  if (!session.url) throw new Error("Stripe did not return a checkout URL");
  redirect(session.url);
}

export async function openBillingPortal(): Promise<void> {
  const user = await requireUser();
  if (!billingEnabled) redirect("/settings/billing");

  const customerId = await getOrCreateCustomerId(user.id);
  const portal = await stripe().billingPortal.sessions.create({
    customer: customerId,
    return_url: appUrl("/settings/billing"),
  });
  redirect(portal.url);
}
