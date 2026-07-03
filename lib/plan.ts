// Central definition of plan limits. Enforced server-side (never trust the
// client). Used by the dashboard for UX and by mutations as a hard gate.

export type PlanId = "free" | "pro";

export const PLAN_LIMITS: Record<
  PlanId,
  { spaces: number; testimonialsPerSpace: number; branding: boolean }
> = {
  free: { spaces: 1, testimonialsPerSpace: 10, branding: true },
  pro: { spaces: 3, testimonialsPerSpace: Infinity, branding: false },
};

export function planLimits(plan: string) {
  return PLAN_LIMITS[(plan as PlanId) in PLAN_LIMITS ? (plan as PlanId) : "free"];
}
