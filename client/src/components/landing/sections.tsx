import Link from "next/link";

const STEPS = [
  {
    title: "Enter your email",
    description: "No account form and no password to create.",
  },
  {
    title: "Get a six-digit code",
    description: "We email it to you. Type it in to sign in.",
    code: true,
  },
  {
    title: "Start a conversation",
    description: "Message people directly, make group chats, or call.",
  },
] as const;

const CODE_DIGITS = ["4", "8", "1", "6", "0", "2"] as const;

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-20">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-3 text-center">
        <h2 className="text-foreground text-3xl font-semibold tracking-tight sm:text-4xl">
          Up and running in a minute
        </h2>
        <p className="text-muted-foreground text-sm leading-6 sm:text-base">
          Three steps, no password.
        </p>
      </div>

      <ol className="mt-12 grid gap-10 sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex flex-col items-start gap-2">
            <span className="bg-primary text-primary-foreground mb-1 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold">
              {index + 1}
            </span>
            <h3 className="text-foreground text-base font-semibold">
              {step.title}
            </h3>
            <p className="text-muted-foreground text-sm leading-6">
              {step.description}
            </p>
            {"code" in step && step.code ? (
              <div
                aria-hidden="true"
                className="mt-2 flex items-center gap-1.5"
              >
                {CODE_DIGITS.map((digit) => (
                  <span
                    key={digit}
                    className="bg-muted text-foreground flex h-8 w-8 items-center justify-center rounded-md text-xs font-semibold"
                  >
                    {digit}
                  </span>
                ))}
              </div>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function CtaSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-20">
      <div className="bg-primary text-primary-foreground flex flex-col items-center gap-4 rounded-xl px-6 py-14 text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Ready for quieter conversations?
        </h2>
        <p className="text-primary-foreground/90 max-w-md text-sm leading-6 sm:text-base">
          Sign in with a code and start talking.
        </p>
        <Link
          href="/login"
          className="bg-background text-foreground hover:bg-background/90 focus-visible:ring-ring mt-2 inline-flex min-h-11 items-center justify-center rounded-lg px-6 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          Start a conversation
        </Link>
      </div>
    </section>
  );
}
