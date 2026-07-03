"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { planLimits } from "@/lib/plan";
import { uniqueSpaceSlug } from "@/lib/slug";
import { createSpaceSchema, updateSpaceSchema, fieldErrors } from "@/lib/validation";

export type FormState = {
  errors?: Record<string, string>;
  message?: string;
  success?: boolean;
};

export async function createSpaceAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  const parsed = createSpaceSchema.safeParse({
    name: formData.get("name"),
    headline: formData.get("headline") || undefined,
    message: formData.get("message") || undefined,
  });
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  // Enforce plan limit server-side.
  const limit = planLimits(user.plan).spaces;
  const count = await prisma.space.count({ where: { ownerId: user.id } });
  if (count >= limit) {
    return {
      message: `Your plan allows ${limit} space${limit === 1 ? "" : "s"}. Upgrade to add more.`,
    };
  }

  const slug = await uniqueSpaceSlug(parsed.data.name);
  const space = await prisma.space.create({
    data: {
      ownerId: user.id,
      name: parsed.data.name,
      slug,
      ...(parsed.data.headline ? { headline: parsed.data.headline } : {}),
      ...(parsed.data.message ? { message: parsed.data.message } : {}),
    },
  });

  revalidatePath("/dashboard");
  redirect(`/spaces/${space.id}`);
}

export async function updateSpaceAction(
  spaceId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (typeof spaceId !== "string") throw new Error("Invalid request");
  const user = await requireUser();

  const space = await prisma.space.findFirst({
    where: { id: spaceId, ownerId: user.id },
    select: { id: true },
  });
  if (!space) throw new Error("Not found");

  const parsed = updateSpaceSchema.safeParse({
    name: formData.get("name"),
    headline: formData.get("headline") || undefined,
    message: formData.get("message") || undefined,
  });
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  // Slug is intentionally never changed: collection links and embeds that
  // are already in the wild must keep working after a rename.
  await prisma.space.update({
    where: { id: space.id },
    data: {
      name: parsed.data.name,
      ...(parsed.data.headline ? { headline: parsed.data.headline } : {}),
      ...(parsed.data.message ? { message: parsed.data.message } : {}),
    },
  });

  revalidatePath(`/spaces/${space.id}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteSpaceAction(spaceId: string): Promise<void> {
  if (typeof spaceId !== "string") throw new Error("Invalid request");
  const user = await requireUser();

  const space = await prisma.space.findFirst({
    where: { id: spaceId, ownerId: user.id },
    select: { id: true },
  });
  if (!space) throw new Error("Not found");

  // Cascades to testimonials via the schema relation.
  await prisma.space.delete({ where: { id: space.id } });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

async function assertOwnsTestimonial(userId: string, testimonialId: string) {
  const t = await prisma.testimonial.findFirst({
    where: { id: testimonialId, space: { ownerId: userId } },
    select: { id: true, spaceId: true },
  });
  if (!t) throw new Error("Not found");
  return t;
}

const VALID_STATUSES = ["approved", "rejected", "pending"] as const;

export async function setTestimonialStatus(
  testimonialId: string,
  status: "approved" | "rejected" | "pending",
) {
  // Server actions are plain HTTP endpoints — validate args at runtime.
  if (typeof testimonialId !== "string" || !VALID_STATUSES.includes(status)) {
    throw new Error("Invalid request");
  }
  const user = await requireUser();
  const t = await assertOwnsTestimonial(user.id, testimonialId);
  await prisma.testimonial.update({
    where: { id: t.id },
    data: { status },
  });
  revalidatePath(`/spaces/${t.spaceId}`);
  revalidatePath("/dashboard");
}

export async function deleteTestimonial(testimonialId: string) {
  const user = await requireUser();
  const t = await assertOwnsTestimonial(user.id, testimonialId);
  await prisma.testimonial.delete({ where: { id: t.id } });
  revalidatePath(`/spaces/${t.spaceId}`);
  revalidatePath("/dashboard");
}
