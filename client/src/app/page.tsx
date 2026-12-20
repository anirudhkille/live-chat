import Link from "next/link";
import {
  Bell,
  CheckCheck,
  Lock,
  MessageCircle,
  Phone,
  Users,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthRedirect } from "@/components/auth-redirect";
import { BrandLogo } from "@/components/brand-logo";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: MessageCircle,
    title: "Direct & group chats",
    description:
      "Message one person or bring everyone together in clear, focused conversations.",
  },
  {
    icon: CheckCheck,
    title: "Real-time delivery",
    description:
      "Messages arrive instantly, with typing indicators and read receipts that keep you in sync.",
  },
  {
    icon: Phone,
    title: "Voice & video calls",
    description:
      "Start a private one-to-one call without leaving the conversation.",
  },
  {
    icon: Lock,
    title: "End-to-end encryption",
    description:
      "Direct messages are encrypted on your device, with passkey-based key recovery.",
  },
  {
    icon: Users,
    title: "Thoughtful controls",
    description:
      "Wallpapers, appearance, notifications, and privacy settings that stay out of the way.",
  },
  {
    icon: Bell,
    title: "Stay in the loop",
    description:
      "Get notified about new messages and incoming calls when you are away.",
  },
] as const;

function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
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

function HeroSection() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 pt-16 pb-20 text-center sm:pt-24">
      <p className="text-primary text-sm font-semibold tracking-wide">
        Private, real-time messaging
      </p>
      <h1 className="text-foreground text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
        Conversations that feel effortless.
      </h1>
      <p className="text-muted-foreground max-w-xl text-base leading-7 text-pretty sm:text-lg">
        A calm place for direct messages, group chats, and calls. Fast, private,
        and easy to get back to.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <Link href="/login" className={cn(buttonVariants({ size: "lg" }))}>
          Start chatting
        </Link>
        <Link
          href="#features"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
        >
          See what is inside
        </Link>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <h2 className="text-foreground text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          Everything you need to stay close
        </h2>
        <p className="text-muted-foreground mt-3 text-base leading-7 text-pretty">
          Simple tools for everyday conversations, built to stay quiet until you
          need them.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <li
            key={feature.title}
            className="border-border bg-card text-card-foreground rounded-xl border p-6"
          >
            <span className="bg-accent text-accent-foreground mb-4 flex h-10 w-10 items-center justify-center rounded-lg">
              <feature.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-foreground text-base font-semibold">
              {feature.title}
            </h3>
            <p className="text-muted-foreground mt-2 text-sm leading-6">
              {feature.description}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SignInSection() {
  return (
    <section className="border-border border-y">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-6 py-20 text-center sm:py-24">
        <h2 className="text-foreground text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          A simpler way to sign in
        </h2>
        <p className="text-muted-foreground max-w-xl text-base leading-7 text-pretty">
          No passwords to remember. Verify your email with a one-time code and
          start chatting in seconds.
        </p>
        <Link
          href="/login"
          className={cn(buttonVariants({ size: "lg" }), "mt-2")}
        >
          Continue to Live Chat
        </Link>
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 text-center sm:flex-row sm:text-left">
      <p className="text-muted-foreground text-sm">
        Live Chat. Quietly connected.
      </p>
      <Link
        href="/login"
        className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors duration-150"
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
        <FeaturesSection />
        <SignInSection />
      </main>
      <SiteFooter />
    </div>
  );
}
