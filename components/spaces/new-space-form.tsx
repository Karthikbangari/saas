"use client";

import { useActionState } from "react";
import { createSpaceAction, type FormState } from "@/app/(dashboard)/spaces/actions";
import { Input, Textarea, Label } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

const initial: FormState = {};

export function NewSpaceForm() {
  const [state, formAction] = useActionState(createSpaceAction, initial);

  return (
    <form action={formAction} className="space-y-5">
      <Field
        label="Product name"
        htmlFor="name"
        error={state.errors?.name}
        hint="Shown to you and used to build the public link."
      >
        <Input id="name" name="name" placeholder="Acme CRM" required maxLength={50} />
      </Field>

      <Field
        label="Collection headline"
        htmlFor="headline"
        error={state.errors?.headline}
        hint="The title customers see on the collection page."
      >
        <Input
          id="headline"
          name="headline"
          placeholder="We'd love your feedback"
          maxLength={80}
        />
      </Field>

      <Field
        label="Prompt message"
        htmlFor="message"
        error={state.errors?.message}
        hint="A short line guiding what to write."
      >
        <Textarea
          id="message"
          name="message"
          rows={3}
          placeholder="Share your experience in a sentence or two."
          maxLength={200}
        />
      </Field>

      {state.message && (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      )}

      <SubmitButton className="w-full" pendingLabel="Creating…">
        Create space
      </SubmitButton>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? (
        <p className="text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
