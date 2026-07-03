import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getOwnedSpace } from "@/lib/spaces";
import { prisma } from "@/lib/prisma";
import { appUrl } from "@/lib/urls";
import { ButtonLink } from "@/components/ui/button";
import { CopyLink } from "@/components/spaces/copy-link";
import { ModerationRow } from "@/components/spaces/moderation-row";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Space" };

const FILTERS = ["pending", "approved", "all"] as const;
type Filter = (typeof FILTERS)[number];

export default async function SpacePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ filter?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const { filter: filterParam } = await searchParams;

  const space = await getOwnedSpace(user.id, id);
  if (!space) notFound();

  const filter: Filter = FILTERS.includes(filterParam as Filter)
    ? (filterParam as Filter)
    : "pending";

  const where = {
    spaceId: space.id,
    ...(filter === "all" ? {} : { status: filter }),
  };
  const [testimonials, counts] = await Promise.all([
    prisma.testimonial.findMany({
      where,
      orderBy: { createdAt: "desc" },
    }),
    prisma.testimonial.groupBy({
      by: ["status"],
      where: { spaceId: space.id },
      _count: { _all: true },
    }),
  ]);

  const countBy = (s: string) =>
    counts.find((c) => c.status === s)?._count._all ?? 0;
  const total = counts.reduce((n, c) => n + c._count._all, 0);
  const collectUrl = appUrl(`/s/${space.slug}`);
  const embedUrl = appUrl(`/embed/${space.slug}`);

  return (
    <div>
      <Link href="/dashboard" className="text-sm text-muted hover:text-foreground">
        ← Back to spaces
      </Link>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{space.name}</h1>
          <p className="mt-1 text-sm text-muted">{space.headline}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={collectUrl} target="_blank" variant="secondary" size="sm">
            Open form ↗
          </ButtonLink>
          <ButtonLink href={`/spaces/${space.id}/embed`} size="sm">
            Get widget
          </ButtonLink>
          <ButtonLink
            href={`/spaces/${space.id}/settings`}
            variant="ghost"
            size="sm"
          >
            Settings
          </ButtonLink>
        </div>
      </div>

      {/* Share link */}
      <div className="mt-6 rounded-xl border border-border bg-surface-muted p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          Collection link
        </p>
        <div className="mt-2 flex items-center gap-2">
          <code className="min-w-0 flex-1 truncate rounded-lg border border-border bg-surface px-3 py-2 text-sm">
            {collectUrl}
          </code>
          <CopyLink url={collectUrl} />
        </div>
      </div>

      {/* Filter tabs */}
      <div className="mt-8 flex gap-1 border-b border-border">
        <Tab id={space.id} filter="pending" active={filter} count={countBy("pending")} />
        <Tab id={space.id} filter="approved" active={filter} count={countBy("approved")} />
        <Tab id={space.id} filter="all" active={filter} count={total} />
      </div>

      {/* List */}
      <div className="mt-6 space-y-3">
        {testimonials.length === 0 ? (
          <EmptyState
            title={
              filter === "pending"
                ? "No testimonials to review"
                : filter === "approved"
                  ? "Nothing published yet"
                  : "No testimonials yet"
            }
            description={
              total === 0
                ? "Share your collection link to start gathering testimonials."
                : "Try a different filter above."
            }
            action={
              total === 0 ? <CopyLink url={collectUrl} label="Copy collection link" /> : undefined
            }
          />
        ) : (
          testimonials.map((t) => <ModerationRow key={t.id} testimonial={t} />)
        )}
      </div>

      <p className="mt-8 text-xs text-muted">
        Embed URL: <code>{embedUrl}</code>
      </p>
    </div>
  );
}

function Tab({
  id,
  filter,
  active,
  count,
}: {
  id: string;
  filter: Filter;
  active: Filter;
  count: number;
}) {
  const isActive = filter === active;
  const label = filter[0].toUpperCase() + filter.slice(1);
  return (
    <Link
      href={`/spaces/${id}?filter=${filter}`}
      className={
        "border-b-2 px-3 py-2 text-sm font-medium transition-colors " +
        (isActive
          ? "border-primary text-foreground"
          : "border-transparent text-muted hover:text-foreground")
      }
    >
      {label}
      <span className="ml-1.5 text-xs text-muted">{count}</span>
    </Link>
  );
}
