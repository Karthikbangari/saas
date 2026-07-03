import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicSpace } from "@/lib/spaces";
import { TestimonialForm } from "@/components/public/testimonial-form";
import { Logo } from "@/components/logo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const space = await getPublicSpace(slug);
  return { title: space ? `${space.name} — leave a testimonial` : "Not found" };
}

export default async function CollectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const space = await getPublicSpace(slug);
  if (!space) notFound();

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-lg">
        <div className="text-center">
          <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">
            {space.headline}
          </h1>
          <p className="mt-2 text-balance text-muted">{space.message}</p>
        </div>

        <div className="relative mt-8 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <TestimonialForm slug={space.slug} />
        </div>

        <div className="mt-8 flex items-center justify-center gap-1.5 text-xs text-muted">
          <span>Collected with</span>
          <Logo className="scale-75" />
        </div>
      </div>
    </main>
  );
}
