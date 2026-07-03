"use client";

import { useActionState, useState, useTransition } from "react";
import {
  updateSpaceAction,
  deleteSpaceAction,
  type FormState,
} from "@/app/(dashboard)/spaces/actions";
import { Input, Textarea, Label } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { Button } from "@/components/ui/button";

const initial: FormState = {};

type Space = {
  id: string;
  name: string;
  headline: string;
  message: string;
};

export function SpaceSettingsForm({ space }: { space: Space }) {
  const [state, formAction] = useActionState(
    updateSpaceAction.bind(null, space.id),
    initial,
  );

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="name">Product name</Label>
        <Input
          id="name"
          name="name"
          defaultValue={space.name}
          required
          maxLength={50}
        />
        {state.errors?.name && (
          <p className="text-xs text-danger">{state.errors.name}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="headline">Collection headline</Label>
        <Input
          id="headline"
          name="headline"
          defaultValue={space.headline}
          maxLength={80}
        />
        {state.errors?.headline && (
          <p className="text-xs text-danger">{state.errors.headline}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="message">Prompt message</Label>
        <Textarea
          id="message"
          name="message"
          rows={3}
          defaultValue={space.message}
          maxLength={200}
        />
        {state.errors?.message && (
          <p className="text-xs text-danger">{state.errors.message}</p>
        )}
      </div>

      {state.message && (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm text-success">
          Changes saved.
        </p>
      )}

      <SubmitButton pendingLabel="Saving…">Save changes</SubmitButton>
    </form>
  );
}

export function DeleteSpace({ space }: { space: Space }) {
  const [confirmText, setConfirmText] = useState("");
  const [pending, startTransition] = useTransition();
  const armed = confirmText === space.name;

  return (
    <div className="rounded-2xl border border-danger/30 bg-danger/5 p-5">
      <h2 className="font-semibold text-danger">Delete this space</h2>
      <p className="mt-1 text-sm text-muted">
        Permanently deletes the space and all its testimonials. The collection
        link and embed stop working immediately. This cannot be undone.
      </p>
      <div className="mt-4 space-y-1.5">
        <Label htmlFor="confirm-delete">
          Type <span className="font-semibold">{space.name}</span> to confirm
        </Label>
        <Input
          id="confirm-delete"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder={space.name}
          autoComplete="off"
        />
      </div>
      <Button
        variant="danger"
        className="mt-4"
        disabled={!armed || pending}
        onClick={() => startTransition(() => deleteSpaceAction(space.id))}
      >
        {pending ? "Deleting…" : "Delete space"}
      </Button>
    </div>
  );
}
