import { redirect } from "next/navigation";
import { auth } from "@/auth";

/**
 * Require an authenticated user in a server component or server action.
 * Redirects to /signin when there is no session.
 */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/signin");
  }
  return session.user;
}

export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}
