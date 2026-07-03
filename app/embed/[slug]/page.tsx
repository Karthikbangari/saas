import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { planLimits } from "@/lib/plan";
import { getApprovedTestimonials } from "@/lib/spaces";
import { appUrl } from "@/lib/urls";
import { Stars } from "@/components/ui/stars";

export const metadata = {
  title: "Wall of Love",
  robots: { index: false },
};

// The embeddable Wall of Love. Rendered inside an <iframe> on customer sites.
// ?theme=dark forces dark; default follows a neutral light look that works
// on most sites.
export default async function EmbedPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ theme?: string }>;
}) {
  const { slug } = await params;
  const { theme } = await searchParams;

  const space = await prisma.space.findUnique({
    where: { slug },
    include: { owner: { select: { plan: true } } },
  });
  if (!space) notFound();

  const testimonials = await getApprovedTestimonials(space.id);
  const showBranding = planLimits(space.owner.plan).branding;
  const dark = theme === "dark";

  return (
    <div
      className={
        (dark ? "dark bg-[#0b0b0f] text-zinc-50" : "bg-white text-zinc-900") +
        " min-h-full p-3 sm:p-4"
      }
    >
      {testimonials.length === 0 ? (
        <p
          className={
            "py-10 text-center text-sm " +
            (dark ? "text-zinc-400" : "text-zinc-500")
          }
        >
          No testimonials yet.
        </p>
      ) : (
        <div className="columns-1 gap-3 sm:columns-2 lg:columns-3 [&>*]:mb-3">
          {testimonials.map((t) => (
            <figure
              key={t.id}
              className={
                "break-inside-avoid rounded-xl border p-4 " +
                (dark
                  ? "border-zinc-800 bg-zinc-900"
                  : "border-zinc-200 bg-white shadow-sm")
              }
            >
              <Stars rating={t.rating} />
              <blockquote
                className={
                  "mt-2 text-sm leading-relaxed " +
                  (dark ? "text-zinc-200" : "text-zinc-700")
                }
              >
                “{t.content}”
              </blockquote>
              <figcaption className="mt-3">
                <span className="text-sm font-semibold">{t.authorName}</span>
                {t.authorRole && (
                  <span
                    className={
                      "block text-xs " +
                      (dark ? "text-zinc-400" : "text-zinc-500")
                    }
                  >
                    {t.authorRole}
                  </span>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {showBranding && (
        <p className="mt-4 text-center">
          <a
            href={appUrl("/")}
            target="_blank"
            rel="noopener noreferrer"
            className={
              "text-xs " +
              (dark
                ? "text-zinc-500 hover:text-zinc-300"
                : "text-zinc-400 hover:text-zinc-600")
            }
          >
            ⚡ Powered by Vouch
          </a>
        </p>
      )}
    </div>
  );
}
