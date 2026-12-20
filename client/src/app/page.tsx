import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthRedirect } from "@/components/auth-redirect";
import { BrandLogo } from "@/components/brand-logo";
import { cn } from "@/lib/utils";

const STATEMENTS = [
  {
    title: "Encrypted on your device",
    description:
      "Direct messages are encrypted before they leave your phone or browser.",
  },
  {
    title: "Calls from any conversation",
    description:
      "Start a voice or video call without leaving the chat you are in.",
  },
  {
    title: "Sign in with a code",
    description:
      "We email you a six-digit code. There is no password to remember.",
  },
] as const;

function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
      <Link
        href="/"
        aria-label="Live Chat home"
        className="focus-visible:ring-ring rounded-lg focus-visible:ring-2 focus-visible:outline-none"
      >
        <BrandLogo />
      </Link>
      <nav className="flex items-center gap-2" aria-label="Account">
        <Link
          href="/login"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
        >
          Log in
        </Link>
        <ThemeToggle />
      </nav>
    </header>
  );
}

function ConversationPreview() {
  return (
    <div
      aria-hidden="true"
      className="border-border bg-card flex flex-col gap-3 rounded-xl border p-5 text-sm"
    >
      <p className="text-muted-foreground border-border border-b pb-3 font-medium">
        Weekend trip
      </p>
      <p className="bg-muted text-foreground max-w-[75%] self-start rounded-2xl rounded-bl-sm px-3.5 py-2 leading-6">
        Are we still on for Saturday?
      </p>
      <p className="bg-primary text-primary-foreground max-w-[75%] self-end rounded-2xl rounded-br-sm px-3.5 py-2 leading-6">
        Yes. I will book the cabin tonight.
      </p>
      <p className="text-muted-foreground pt-1 text-center text-xs">
        Encrypted on this device
      </p>
    </div>
  );
}

function HeroSection() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-12 pb-20 lg:grid-cols-2 lg:pt-20">
      <div className="flex flex-col gap-6">
        <h1 className="text-foreground text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl">
          Private conversations, without the noise.
        </h1>
        <p className="text-muted-foreground max-w-md text-base leading-7 text-pretty sm:text-lg">
          Direct messages, group chats, and calls in one place. Direct messages
          are encrypted on your device.
        </p>
        <div>
          <Link href="/login" className={cn(buttonVariants({ size: "lg" }))}>
            Start a conversation
          </Link>
        </div>
      </div>
      <ConversationPreview />
    </section>
  );
}

function StatementsSection() {
  return (
    <section className="border-border mx-auto grid max-w-6xl gap-10 border-t px-6 py-16 sm:grid-cols-3">
      {STATEMENTS.map((statement) => (
        <div key={statement.title} className="flex flex-col gap-2">
          <h2 className="text-foreground text-base font-semibold">
            {statement.title}
          </h2>
          <p className="text-muted-foreground text-sm leading-6">
            {statement.description}
          </p>
        </div>
      ))}
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="border-border mx-auto flex w-full max-w-6xl items-center justify-between gap-4 border-t px-6 py-8">
      <p className="text-foreground text-sm font-medium">Live Chat</p>
      <Link
        href="/login"
        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring rounded text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
      >
        Log in
      </Link>
    </footer>
  );
}

export default function HomePage() {
  return (
    <div className="bg-background min-h-dvh">
      <AuthRedirect />
      <SiteHeader />
      <main>
        <HeroSection />
        <StatementsSection />
      </main>
      <SiteFooter />
    </div>
  );
}
