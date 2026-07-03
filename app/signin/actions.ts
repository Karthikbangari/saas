"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";

export type SignInState = { error?: string };

function isRedirectError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "digest" in err &&
    typeof (err as { digest: unknown }).digest === "string" &&
    (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
  );
}

export async function signInWithEmail(
  _prev: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }

  try {
    await signIn("nodemailer", {
      email,
      redirectTo: "/dashboard",
    });
  } catch (err) {
    // A successful email sign-in throws a redirect to the verify page.
    if (isRedirectError(err)) throw err;
    if (err instanceof AuthError) {
      return { error: "Could not send the sign-in link. Please try again." };
    }
    throw err;
  }
  return {};
}

export async function signInWithGoogle() {
  await signIn("google", { redirectTo: "/dashboard" });
}
