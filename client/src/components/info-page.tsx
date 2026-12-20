import Link from "next/link";
import type { ReactNode } from "react";

import { BrandLogo } from "@/components/brand-logo";

export function InfoPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-background min-h-dvh">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-5">
        <Link
          href="/"
          aria-label="Live Chat home"
          className="focus-visible:ring-ring rounded-lg focus-visible:ring-2 focus-visible:outline-none"
        >
          <BrandLogo />
        </Link>
        <Link
          href="/"
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring rounded text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          Back home
        </Link>
      </header>
      <main className="mx-auto flex max-w-3xl flex-col gap-5 px-6 py-12 sm:py-16">
        <h1 className="text-foreground text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <div className="text-muted-foreground flex flex-col gap-4 text-sm leading-7 sm:text-base">
          {children}
        </div>
      </main>
    </div>
  );
}
