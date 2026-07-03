import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Check your email" };

export default function CheckEmailPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm text-center">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="rounded-2xl border border-border bg-surface p-8">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-surface-muted">
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-primary" fill="none" aria-hidden>
              <path
                d="M4 6h16v12H4z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="m4 7 8 6 8-6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight">
            Check your email
          </h1>
          <p className="mt-2 text-sm text-muted">
            We sent you a sign-in link. Click it to finish signing in. You can
            close this tab.
          </p>
          <p className="mt-4 text-xs text-muted">
            In local development, the link is printed in your terminal.
          </p>
        </div>
        <ButtonLink href="/signin" variant="ghost" size="sm" className="mt-6">
          ← Back to sign in
        </ButtonLink>
      </div>
    </main>
  );
}
