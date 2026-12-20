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

const PREVIEW_CHATS = [
  {
    name: "Weekend trip",
    preview: "Yes. I will book the cabin tonight.",
    time: "9:41",
    unread: 0,
  },
  {
    name: "Ada Lovelace",
    preview: "Sent you the files",
    time: "9:12",
    unread: 2,
  },
  {
    name: "Design team",
    preview: "Friday review moved to 3pm",
    time: "Mon",
    unread: 0,
  },
] as const;

function ConversationPreview() {
  return (
    <div
      aria-hidden="true"
      className="border-border bg-card grid overflow-hidden rounded-xl border text-sm sm:grid-cols-[minmax(0,_0.9fr)_minmax(0,_1.1fr)]"
    >
      <ul className="border-border hidden flex-col sm:flex sm:border-r">
        {PREVIEW_CHATS.map((chat, index) => (
          <li
            key={chat.name}
            className={cn(
              "flex items-center gap-3 px-4 py-3.5",
              index === 0 && "bg-accent"
            )}
          >
            <span className="bg-muted text-muted-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
              {chat.name.slice(0, 1)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="text-foreground block truncate font-medium">
                {chat.name}
              </span>
              <span className="text-muted-foreground block truncate text-xs">
                {chat.preview}
              </span>
            </span>
            {chat.unread > 0 && (
              <span className="bg-primary text-primary-foreground rounded-full px-1.5 text-xs font-semibold">
                {chat.unread}
              </span>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-3 p-5">
        <p className="text-foreground border-border border-b pb-3 font-medium">
          Weekend trip
        </p>
        <p className="bg-muted text-foreground max-w-[80%] self-start rounded-2xl rounded-bl-sm px-3.5 py-2 leading-6">
          Are we still on for Saturday?
        </p>
        <p className="bg-primary text-primary-foreground max-w-[80%] self-end rounded-2xl rounded-br-sm px-3.5 py-2 leading-6">
          Yes. I will book the cabin tonight.
        </p>
        <p className="text-muted-foreground pt-1 text-xs">
          Encrypted on this device
        </p>
      </div>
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
          Direct messages, group chats, and calls in one place, with direct
          messages encrypted on your device.
        </p>
        <div className="flex flex-col items-start gap-3">
          <Link href="/login" className={cn(buttonVariants({ size: "lg" }))}>
            Start a conversation
          </Link>
          <p className="text-muted-foreground text-sm">
            No password. We email you a six-digit code.
          </p>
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
      <div className="flex flex-col gap-1">
        <p className="text-foreground text-sm font-medium">Live Chat</p>
        <p className="text-muted-foreground text-sm">Built by Anirudh Kille</p>
      </div>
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
