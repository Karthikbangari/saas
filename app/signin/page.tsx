import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Logo } from "@/components/logo";
import { EmailForm } from "@/components/auth/email-form";
import { GoogleButton } from "@/components/auth/google-button";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  const googleEnabled = Boolean(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
  );

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h1 className="text-center text-xl font-semibold tracking-tight">
            Sign in to Vouch
          </h1>
          <p className="mt-1 text-center text-sm text-muted">
            Welcome back. Sign in to manage your testimonials.
          </p>

          <div className="mt-6 space-y-3">
            {googleEnabled && (
              <>
                <GoogleButton />
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-xs text-muted">or</span>
                  <div className="h-px flex-1 bg-border" />
                </div>
              </>
            )}
            <EmailForm />
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          By continuing you agree to our Terms and Privacy Policy.
        </p>
      </div>
    </main>
  );
}
