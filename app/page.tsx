import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/logo";

const steps = [
  {
    title: "Create a space",
    body: "Set up a collection page for your product in under a minute. No design work needed.",
  },
  {
    title: "Share the link",
    body: "Send your customers a link. They leave a testimonial in seconds — no account required.",
  },
  {
    title: "Show the proof",
    body: "Approve the ones you love and embed a clean Wall of Love on your site.",
  },
];

const proFeatures = [
  "Unlimited testimonials",
  "Up to 3 spaces",
  "No Vouch branding",
  "Widget theming",
  "Priority support",
];

export default function Home() {
  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="flex items-center gap-2 sm:gap-3">
            <ButtonLink href="/signin" variant="ghost" size="sm">
              Sign in
            </ButtonLink>
            <ButtonLink href="/signin" size="sm">
              Get started
            </ButtonLink>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24">
          <span className="inline-flex items-center rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-medium text-muted">
            Social proof, without the busywork
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-6xl">
            Collect testimonials. Show the proof that sells.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-balance text-lg text-muted">
            Vouch gives you a shareable link to gather testimonials and a clean,
            embeddable Wall of Love for your site. No screenshots, no chasing.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href="/signin" size="lg" className="w-full sm:w-auto">
              Start free
            </ButtonLink>
            <ButtonLink
              href="#pricing"
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
            >
              See pricing
            </ButtonLink>
          </div>
          <p className="mt-4 text-sm text-muted">
            Free plan available · No credit card required
          </p>
        </section>

        {/* How it works */}
        <section className="border-y border-border bg-surface-muted">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
              Three steps to a wall of proof
            </h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {steps.map((step, i) => (
                <div
                  key={step.title}
                  className="rounded-2xl border border-border bg-surface p-6"
                >
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                    {i + 1}
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm text-muted">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
            Simple, honest pricing
          </h2>
          <p className="mt-3 text-center text-muted">
            Start free. Upgrade when you need more.
          </p>
          <div className="mx-auto mt-10 grid max-w-3xl gap-6 sm:grid-cols-2">
            {/* Free */}
            <div className="rounded-2xl border border-border bg-surface p-6">
              <h3 className="text-lg font-semibold">Free</h3>
              <p className="mt-1 text-sm text-muted">
                To get your first proof up.
              </p>
              <p className="mt-4 text-3xl font-bold">
                $0<span className="text-base font-normal text-muted">/mo</span>
              </p>
              <ul className="mt-6 space-y-2 text-sm">
                <li className="flex gap-2">
                  <Check /> 1 space
                </li>
                <li className="flex gap-2">
                  <Check /> Up to 10 testimonials
                </li>
                <li className="flex gap-2">
                  <Check /> Embeddable Wall of Love
                </li>
              </ul>
              <ButtonLink
                href="/signin"
                variant="secondary"
                className="mt-6 w-full"
              >
                Start free
              </ButtonLink>
            </div>

            {/* Pro */}
            <div className="relative rounded-2xl border-2 border-primary bg-surface p-6">
              <span className="absolute -top-3 right-6 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                Most popular
              </span>
              <h3 className="text-lg font-semibold">Pro</h3>
              <p className="mt-1 text-sm text-muted">For growing products.</p>
              <p className="mt-4 text-3xl font-bold">
                $19<span className="text-base font-normal text-muted">/mo</span>
              </p>
              <ul className="mt-6 space-y-2 text-sm">
                {proFeatures.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check /> {f}
                  </li>
                ))}
              </ul>
              <ButtonLink href="/signin" className="mt-6 w-full">
                Get started
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <Logo />
          <p className="text-sm text-muted">
            © {new Date().getFullYear()} Vouch. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}

function Check() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className="mt-0.5 h-4 w-4 shrink-0 text-success"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0l-3.5-3.5a1 1 0 1 1 1.4-1.4l2.8 2.79 6.8-6.79a1 1 0 0 1 1.4 0Z"
        clipRule="evenodd"
      />
    </svg>
  );
}
