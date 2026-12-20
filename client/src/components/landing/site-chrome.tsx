import Link from "next/link";

import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
      <Link
        href="/"
        aria-label="Live Chat home"
        className="focus-visible:ring-ring rounded-lg focus-visible:ring-2 focus-visible:outline-none"
      >
        <BrandLogo />
      </Link>
      <nav className="flex items-center gap-4 sm:gap-6" aria-label="Account">
        <Link
          href="#features"
          className="text-muted-foreground hover:text-foreground hidden text-sm font-medium transition-colors sm:inline"
        >
          Features
        </Link>
        <Link
          href="#how-it-works"
          className="text-muted-foreground hover:text-foreground hidden text-sm font-medium transition-colors sm:inline"
        >
          How it works
        </Link>
        <ThemeToggle />
        <Link
          href="/login"
          className="bg-foreground text-background dark:bg-secondary dark:text-foreground focus-visible:ring-ring inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-medium transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          Log in
        </Link>
      </nav>
    </header>
  );
}

const FOOTER_SECTIONS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Security", href: "/settings/security" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Start a conversation", href: "/login" },
      { label: "Sign in with a code", href: "/login" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Contact", href: "/contact" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-secondary border-border/20 border-t">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="flex flex-col items-start gap-4">
            <BrandLogo />
            <p className="text-muted-foreground max-w-xs text-sm leading-6">
              Private conversations, without the noise. Direct messages, group
              chats and calls in one place.
            </p>
          </div>
          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title} className="flex flex-col gap-3">
              <h2 className="text-muted-foreground text-[13px] font-medium">
                {section.title}
              </h2>
              <ul className="flex flex-col gap-2.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-muted-foreground hover:text-foreground focus-visible:ring-ring rounded text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="text-muted-foreground border-border/20 mt-12 flex flex-col gap-2 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Live Chat. All rights reserved.</p>
          <p>
            Built by{" "}
            <a
              href="https://anirudhkille.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground focus-visible:ring-ring rounded font-medium underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:outline-none"
            >
              Anirudh Kille
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
