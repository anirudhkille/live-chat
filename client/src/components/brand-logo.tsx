import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={cn("h-8 w-8 shrink-0", className)}
      fill="none"
    >
      <rect x="4" y="4" width="56" height="56" rx="15" fill="currentColor" />
      <path
        d="M21 18v21a7 7 0 0 0 7 7h15"
        stroke="var(--primary-foreground)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="21" r="4.5" fill="var(--primary-foreground)" />
    </svg>
  );
}

export function BrandLogo({
  className,
  markClassName,
}: {
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark className={cn("text-primary h-9 w-9", markClassName)} />
      <span className="text-foreground text-[1.375rem] leading-none font-semibold tracking-[-0.02em]">
        Live Chat
      </span>
    </span>
  );
}
