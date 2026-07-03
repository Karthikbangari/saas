import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { planLimits } from "@/lib/plan";
import { NewSpaceForm } from "@/components/spaces/new-space-form";

export const metadata: Metadata = { title: "New space" };

export default async function NewSpacePage() {
  const user = await requireUser();

  // Guard the route itself, not just the action.
  const limit = planLimits(user.plan).spaces;
  const count = await prisma.space.count({ where: { ownerId: user.id } });
  if (count >= limit) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-lg">
      <Link
        href="/dashboard"
        className="text-sm text-muted hover:text-foreground"
      >
        ← Back to spaces
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">
        Create a space
      </h1>
      <p className="mt-1 text-sm text-muted">
        One space per product. You can edit these details later.
      </p>
      <div className="mt-8 rounded-2xl border border-border bg-surface p-6">
        <NewSpaceForm />
      </div>
    </div>
  );
}
