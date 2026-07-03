"use client";

import { useActionState, useState } from "react";
import { submitTestimonial, type SubmitState } from "@/app/s/[slug]/actions";
import { Input, Textarea, Label } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

const initial: SubmitState = {};

export function TestimonialForm({ slug }: { slug: string }) {
  const [state, formAction] = useActionState(submitTestimonial, initial);

  if (state.ok) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-success/10 text-success">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
            <path
              d="m5 13 4 4L19 7"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-semibold">Thank you!</h2>
        <p className="mt-1 text-sm text-muted">
          Your testimonial was submitted and is awaiting review.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="slug" value={slug} />
      {/* Honeypot — hidden from real users */}
      <div className="absolute -left-[9999px] top-auto" aria-hidden>
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <RatingInput error={state.errors?.rating} />

      <div className="space-y-1.5">
        <Label htmlFor="content">Your testimonial</Label>
        <Textarea
          id="content"
          name="content"
          rows={4}
          required
          minLength={10}
          maxLength={600}
          placeholder="What did you like? What changed for you?"
        />
        {state.errors?.content && (
          <p className="text-xs text-danger">{state.errors.content}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="authorName">Your name</Label>
          <Input
            id="authorName"
            name="authorName"
            required
            maxLength={60}
            placeholder="Jane Doe"
            autoComplete="name"
          />
          {state.errors?.authorName && (
            <p className="text-xs text-danger">{state.errors.authorName}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="authorRole">
            Role / company <span className="text-muted">(optional)</span>
          </Label>
          <Input
            id="authorRole"
            name="authorRole"
            maxLength={80}
            placeholder="Founder at Acme"
            autoComplete="organization-title"
          />
          {state.errors?.authorRole && (
            <p className="text-xs text-danger">{state.errors.authorRole}</p>
          )}
        </div>
      </div>

      {state.message && (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      )}

      <SubmitButton className="w-full" pendingLabel="Submitting…">
        Submit testimonial
      </SubmitButton>
    </form>
  );
}

function RatingInput({ error }: { error?: string }) {
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);

  return (
    <div className="space-y-1.5">
      <Label htmlFor="rating-group">How would you rate it?</Label>
      <input type="hidden" name="rating" value={rating} />
      <div id="rating-group" role="radiogroup" className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => {
          const active = n <= (hover || rating);
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              className="p-0.5"
            >
              <svg
                viewBox="0 0 20 20"
                className={
                  "h-7 w-7 transition-colors " +
                  (active ? "text-warning" : "text-border")
                }
                fill="currentColor"
                aria-hidden
              >
                <path d="M10 1.5l2.6 5.3 5.9.86-4.25 4.14 1 5.87L10 15.9l-5.25 2.77 1-5.87L1.5 7.66l5.9-.86L10 1.5z" />
              </svg>
            </button>
          );
        })}
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
