import { prisma } from "@/lib/prisma";

/** All spaces for a user, with testimonial counts by status. */
export async function getUserSpaces(userId: string) {
  const spaces = await prisma.space.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { testimonials: true } },
    },
  });

  // Approved counts in one grouped query (avoids N+1).
  const grouped = await prisma.testimonial.groupBy({
    by: ["spaceId"],
    where: { space: { ownerId: userId }, status: "approved" },
    _count: { _all: true },
  });
  const approvedBySpace = new Map(
    grouped.map((g) => [g.spaceId, g._count._all]),
  );

  return spaces.map((s) => ({
    ...s,
    total: s._count.testimonials,
    approved: approvedBySpace.get(s.id) ?? 0,
  }));
}

/** A space owned by the user, or null. Enforces ownership. */
export async function getOwnedSpace(userId: string, spaceId: string) {
  return prisma.space.findFirst({
    where: { id: spaceId, ownerId: userId },
  });
}

/** Public lookup by slug (no ownership). */
export async function getPublicSpace(slug: string) {
  return prisma.space.findUnique({ where: { slug } });
}

export async function getApprovedTestimonials(spaceId: string) {
  return prisma.testimonial.findMany({
    where: { spaceId, status: "approved" },
    orderBy: { createdAt: "desc" },
  });
}
