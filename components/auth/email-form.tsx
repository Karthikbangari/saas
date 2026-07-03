"use client";

import { useActionState } from "react";
import { signInWithEmail, type SignInState } from "@/app/signin/actions";
import { Input, Label } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

const initial: SignInState = {};

export function EmailForm() {
  const [state, formAction] = useActionState(signInWithEmail, initial);

  return (
    <form action={formAction} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          required
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <SubmitButton className="w-full" pendingLabel="Sending link…">
        Continue with email
      </SubmitButton>
    </form>
  );
}
