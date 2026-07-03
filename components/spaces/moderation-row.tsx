"use client";

import { useTransition } from "react";
import {
  setTestimonialStatus,
  deleteTestimonial,
} from "@/app/(dashboard)/spaces/actions";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Stars } from "@/components/ui/stars";

type Testimonial = {
  id: string;
  authorName: string;
  authorRole: string | null;
  rating: number;
  content: string;
  status: string;
  createdAt: Date;
};

export function ModerationRow({ testimonial }: { testimonial: Testimonial }) {
  const [pending, startTransition] = useTransition();

  function update(status: "approved" | "rejected" | "pending") {
    startTransition(() => setTestimonialStatus(testimonial.id, status));
  }

  function remove() {
    if (!window.confirm("Delete this testimonial? This cannot be undone.")) return;
    startTransition(() => deleteTestimonial(testimonial.id));
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{testimonial.authorName}</span>
            {testimonial.authorRole && (
              <span className="text-sm text-muted">{testimonial.authorRole}</span>
            )}
          </div>
          <Stars rating={testimonial.rating} className="mt-1" />
        </div>
        <StatusBadge status={testimonial.status} />
      </div>

      <p className="mt-3 text-sm text-foreground/90">{testimonial.content}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {testimonial.status !== "approved" && (
          <Button size="sm" onClick={() => update("approved")} disabled={pending}>
            Approve
          </Button>
        )}
        {testimonial.status !== "rejected" && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => update("rejected")}
            disabled={pending}
          >
            Reject
          </Button>
        )}
        {testimonial.status !== "pending" && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => update("pending")}
            disabled={pending}
          >
            Reset
          </Button>
        )}
        <button
          onClick={remove}
          disabled={pending}
          className="ml-auto text-sm text-danger hover:underline disabled:opacity-50"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
