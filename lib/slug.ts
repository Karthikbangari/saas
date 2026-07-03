import { prisma } from "@/lib/prisma";

function baseSlug(name: string): string {
  const s = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return s || "space";
}

/** Generate a unique slug for a Space, appending a short suffix on collision. */
export async function uniqueSpaceSlug(name: string): Promise<string> {
  const base = baseSlug(name);
  let slug = base;
  for (let i = 0; i < 6; i++) {
    const existing = await prisma.space.findUnique({ where: { slug } });
    if (!existing) return slug;
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  // Extremely unlikely fallback.
  return `${base}-${Date.now().toString(36)}`;
}
