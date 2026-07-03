import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <Logo />
      <h1 className="mt-8 text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-2 max-w-sm text-muted">
        This page doesn&apos;t exist — the link may be old or mistyped.
      </p>
      <ButtonLink href="/" variant="secondary" className="mt-8">
        Back to home
      </ButtonLink>
    </main>
  );
}
