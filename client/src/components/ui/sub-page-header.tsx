"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { cn } from "@/lib/utils";

interface SubPageHeaderProps {
  title?: string;
  href?: string;
  onBack?: () => void;
  children?: React.ReactNode;
  className?: string;
}

const BACK_CLASS =
  "inline-flex h-11 w-11 items-center justify-center rounded-lg text-foreground transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function SubPageHeader({
  title,
  href,
  onBack,
  children,
  className,
}: SubPageHeaderProps) {
  return (
    <header
      className={cn(
        "border-border flex min-h-16 items-center gap-3 border-b px-4 py-2",
        className
      )}
    >
      {href ? (
        <Link href={href} aria-label="Back" className={BACK_CLASS}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
      ) : (
        <button
          type="button"
          aria-label="Back"
          onClick={onBack}
          className={BACK_CLASS}
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
      {title && (
        <span className="text-foreground text-base font-semibold">{title}</span>
      )}
      {children}
    </header>
  );
}
