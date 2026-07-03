import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { billingEnabled } from "@/lib/stripe";
import { PLAN_LIMITS } from "@/lib/plan";
import { startCheckout, openBillingPortal } from "./actions";
import { SubmitButton } from "@/components/ui/submit-button";

export const metadata: Metadata = { title: "Billing" };

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ upgraded?: string }>;
}) {
  const sessionUser = await requireUser();
  const { upgraded } = await searchParams;

  // Read fresh from the DB — the session copy can lag right after checkout.
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: sessionUser.id },
    select: { plan: true, stripeCurrentPeriodEnd: true },
  });
  const isPro = user.plan === "pro";

  return (
    <div className="mx-auto max-w-xl">
      <Link href="/dashboard" className="text-sm text-muted hover:text-foreground">
        ← Back to spaces
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Billing</h1>

      {upgraded && !isPro && (
        <div className="mt-6 rounded-xl border border-border bg-surface-muted p-4 text-sm text-muted">
          Payment received — your account will switch to Pro within a minute.
          Refresh this page shortly.
        </div>
      )}
      {upgraded && isPro && (
        <div className="mt-6 rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success">
          You&apos;re on Pro now. Thanks for supporting Vouch!
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted">Current plan</p>
            <p className="mt-1 text-xl font-semibold">
              {isPro ? "Pro" : "Free"}
            </p>
          </div>
          <span className="text-2xl font-bold">
            {isPro ? "$19" : "$0"}
            <span className="text-sm font-normal text-muted">/mo</span>
          </span>
        </div>

        <ul className="mt-4 space-y-1 text-sm text-muted">
          <li>
            {isPro ? PLAN_LIMITS.pro.spaces : PLAN_LIMITS.free.spaces}{" "}
            space{(isPro ? PLAN_LIMITS.pro.spaces : PLAN_LIMITS.free.spaces) > 1 ? "s" : ""}
          </li>
          <li>
            {isPro
              ? "Unlimited testimonials"
              : `${PLAN_LIMITS.free.testimonialsPerSpace} testimonials per space`}
          </li>
          <li>{isPro ? "No Vouch branding" : "“Powered by Vouch” on embeds"}</li>
        </ul>

        {isPro && user.stripeCurrentPeriodEnd && (
          <p className="mt-4 text-xs text-muted">
            Renews {user.stripeCurrentPeriodEnd.toLocaleDateString()}
          </p>
        )}

        <div className="mt-6">
          {!billingEnabled ? (
            <p className="rounded-lg border border-border bg-surface-muted p-3 text-sm text-muted">
              Billing isn&apos;t configured in this environment. Set the
              STRIPE_* environment variables to enable upgrades.
            </p>
          ) : isPro ? (
            <form action={openBillingPortal}>
              <SubmitButton variant="secondary" pendingLabel="Opening portal…">
                Manage subscription
              </SubmitButton>
            </form>
          ) : (
            <form action={startCheckout}>
              <SubmitButton pendingLabel="Redirecting to Stripe…">
                Upgrade to Pro — $19/mo
              </SubmitButton>
            </form>
          )}
        </div>
      </div>

      {isPro && (
        <p className="mt-4 text-xs text-muted">
          Cancel anytime from the billing portal. Your testimonials stay if
          you downgrade — you just can&apos;t collect past the free limits.
        </p>
      )}
    </div>
  );
}
