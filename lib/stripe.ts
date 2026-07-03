import Stripe from "stripe";

// Billing is optional at runtime: without keys the app runs free-plan only
// (local dev, or pre-Stripe launch). Callers must check `billingEnabled`.
export const billingEnabled = Boolean(
  process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID_PRO,
);

let client: Stripe | null = null;

export function stripe(): Stripe {
  if (!billingEnabled) {
    throw new Error("Billing is not configured (missing STRIPE_* env vars).");
  }
  if (!client) {
    client = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }
  return client;
}

export const PRO_PRICE_ID = () => process.env.STRIPE_PRICE_ID_PRO!;
