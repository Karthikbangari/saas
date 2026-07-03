import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { planLimits } from "@/lib/plan";

// Public, read-only JSON feed of approved testimonials for a space.
// Used by the embed page and available to customers who want to render
// testimonials themselves.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const space = await prisma.space.findUnique({
    where: { slug },
    include: { owner: { select: { plan: true } } },
  });
  if (!space) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const testimonials = await prisma.testimonial.findMany({
    where: { spaceId: space.id, status: "approved" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      authorName: true,
      authorRole: true,
      rating: true,
      content: true,
      createdAt: true,
    },
  });

  return NextResponse.json(
    {
      space: { name: space.name, slug: space.slug },
      branding: planLimits(space.owner.plan).branding,
      count: testimonials.length,
      testimonials,
    },
    {
      headers: {
        // Cache at the edge for a minute; embeds don't need to be realtime.
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        "Access-Control-Allow-Origin": "*",
      },
    },
  );
}
