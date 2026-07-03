import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { getUserSpaces } from "@/lib/spaces";
import { planLimits } from "@/lib/plan";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const spaces = await getUserSpaces(user.id);
  const limit = planLimits(user.plan).spaces;
  const atLimit = spaces.length >= limit;

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Spaces</h1>
          <p className="mt-1 text-sm text-muted">
            {spaces.length} of {limit === Infinity ? "∞" : limit} used
          </p>
        </div>
        {!atLimit ? (
          <ButtonLink href="/spaces/new">New space</ButtonLink>
        ) : (
          <ButtonLink href="/settings/billing" variant="secondary">
            Upgrade for more
          </ButtonLink>
        )}
      </div>

      {spaces.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Create your first space"
            description="A space is a collection page for one product. Share its link to start gathering testimonials."
            action={<ButtonLink href="/spaces/new">New space</ButtonLink>}
          />
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {spaces.map((space) => (
            <li key={space.id}>
              <Link
                href={`/spaces/${space.id}`}
                className="block rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-primary/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-semibold">{space.name}</h2>
                  {space.total > space.approved && (
                    <span className="rounded-full bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">
                      {space.total - space.approved} pending
                    </span>
                  )}
                </div>
                <p className="mt-1 line-clamp-1 text-sm text-muted">
                  /{space.slug}
                </p>
                <div className="mt-4 flex gap-4 text-sm text-muted">
                  <span>
                    <span className="font-semibold text-foreground">
                      {space.approved}
                    </span>{" "}
                    published
                  </span>
                  <span>
                    <span className="font-semibold text-foreground">
                      {space.total}
                    </span>{" "}
                    total
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
