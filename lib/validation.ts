import { z } from "zod";

export const createSpaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(50, "Name must be 50 characters or fewer."),
  headline: z
    .string()
    .trim()
    .max(80, "Headline must be 80 characters or fewer.")
    .optional(),
  message: z
    .string()
    .trim()
    .max(200, "Message must be 200 characters or fewer.")
    .optional(),
});

export const updateSpaceSchema = createSpaceSchema;

export const createTestimonialSchema = z.object({
  authorName: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(60, "Name must be 60 characters or fewer."),
  authorRole: z
    .string()
    .trim()
    .max(80, "Role must be 80 characters or fewer.")
    .optional(),
  rating: z.coerce.number().int().min(1).max(5),
  content: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters.")
    .max(600, "Testimonial must be 600 characters or fewer."),
});

export type CreateSpaceInput = z.infer<typeof createSpaceSchema>;
export type CreateTestimonialInput = z.infer<typeof createTestimonialSchema>;

/** Flatten Zod errors into { field: firstMessage } for form display. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
