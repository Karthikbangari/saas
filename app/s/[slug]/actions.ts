"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { planLimits } from "@/lib/plan";
import { rateLimit } from "@/lib/rate-limit";
import { createTestimonialSchema, fieldErrors } from "@/lib/validation";

export type SubmitState = {
  ok?: boolean;
  errors?: Record<string, string>;
  message?: string;
};

export async function submitTestimonial(
  _prev: SubmitState,
  formData: FormData,
): Promise<SubmitState> {
  const slug = String(formData.get("slug") ?? "");

  // Honeypot: real users never fill this hidden field.
  if (String(formData.get("company") ?? "").trim() !== "") {
    return { ok: true }; // silently accept, drop the bot
  }

  const space = await prisma.space.findUnique({
    where: { slug },
    include: { owner: { select: { plan: true } } },
  });
  if (!space) {
    return { message: "This collection link is no longer available." };
  }

  // Rate limit per space + client IP (best-effort).
  const hdrs = await headers();
  const ip =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip") ||
    "unknown";
  const rl = rateLimit(`submit:${space.id}:${ip}`, {
    limit: 5,
    windowMs: 60 * 60 * 1000,
  });
  if (!rl.ok) {
    return { message: "Too many submissions. Please try again later." };
  }

  const parsed = createTestimonialSchema.safeParse({
    authorName: formData.get("authorName"),
    authorRole: formData.get("authorRole") || undefined,
    rating: formData.get("rating"),
    content: formData.get("content"),
  });
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  // Enforce the owner's plan testimonial cap per space.
  const cap = planLimits(space.owner.plan).testimonialsPerSpace;
  if (Number.isFinite(cap)) {
    const count = await prisma.testimonial.count({
      where: { spaceId: space.id },
    });
    if (count >= cap) {
      return {
        message:
          "This collection has reached its limit. Please contact the owner.",
      };
    }
  }

  await prisma.testimonial.create({
    data: {
      spaceId: space.id,
      authorName: parsed.data.authorName,
      authorRole: parsed.data.authorRole ?? null,
      rating: parsed.data.rating,
      content: parsed.data.content,
      status: "pending",
    },
  });

  return { ok: true };
}
