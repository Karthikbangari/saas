import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getOwnedSpace } from "@/lib/spaces";
import { appUrl } from "@/lib/urls";
import { EmbedCode } from "@/components/spaces/embed-code";

export const metadata: Metadata = { title: "Embed widget" };

export default async function EmbedSetupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const space = await getOwnedSpace(user.id, id);
  if (!space) notFound();

  const embedUrl = appUrl(`/embed/${space.slug}`);
  const snippet = [
    `<iframe`,
    `  src="${embedUrl}"`,
    `  style="width:100%;border:0;min-height:420px"`,
    `  title="${space.name} testimonials"`,
    `  loading="lazy"`,
    `></iframe>`,
  ].join("\n");

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href={`/spaces/${space.id}`}
        className="text-sm text-muted hover:text-foreground"
      >
        ← Back to {space.name}
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight">
        Embed your Wall of Love
      </h1>
      <p className="mt-1 text-sm text-muted">
        Paste this snippet into your site where you want testimonials to
        appear. Only approved testimonials are shown.
      </p>

      <div className="mt-6">
        <EmbedCode code={snippet} />
      </div>

      <p className="mt-3 text-xs text-muted">
        Tip: add <code>?theme=dark</code> to the URL for dark sites.
      </p>

      <h2 className="mt-10 text-lg font-semibold">Live preview</h2>
      <div className="mt-3 overflow-hidden rounded-xl border border-border">
        <iframe
          src={embedUrl}
          title={`${space.name} testimonials preview`}
          className="h-[420px] w-full border-0"
          loading="lazy"
        />
      </div>
    </div>
  );
}
