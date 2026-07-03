import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getOwnedSpace } from "@/lib/spaces";
import {
  SpaceSettingsForm,
  DeleteSpace,
} from "@/components/spaces/space-settings-form";

export const metadata: Metadata = { title: "Space settings" };

export default async function SpaceSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const space = await getOwnedSpace(user.id, id);
  if (!space) notFound();

  return (
    <div className="mx-auto max-w-xl">
      <Link
        href={`/spaces/${space.id}`}
        className="text-sm text-muted hover:text-foreground"
      >
        ← Back to {space.name}
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight">
        Space settings
      </h1>
      <p className="mt-1 text-sm text-muted">
        The public link <code>/s/{space.slug}</code> never changes, so shared
        links keep working after a rename.
      </p>

      <div className="mt-6 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <SpaceSettingsForm
          space={{
            id: space.id,
            name: space.name,
            headline: space.headline,
            message: space.message,
          }}
        />
      </div>

      <div className="mt-8">
        <DeleteSpace
          space={{
            id: space.id,
            name: space.name,
            headline: space.headline,
            message: space.message,
          }}
        />
      </div>
    </div>
  );
}
