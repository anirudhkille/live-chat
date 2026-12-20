import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      aria-hidden="true"
      className={cn("h-9 w-9 shrink-0", className)}
    >
      <rect width="512" height="512" rx="116" fill="#0A6FA8" />
      <rect
        x="228"
        y="116"
        width="188"
        height="148"
        rx="60"
        fill="#FFFFFF"
        opacity="0.55"
      />
      <path
        fill="#FFFFFF"
        d="M170 196h92a70 70 0 0 1 70 70v30a70 70 0 0 1-70 70H190l-84 52 26-72a70 70 0 0 1-32-60v-20a70 70 0 0 1 70-70z"
      />
      <circle cx="188" cy="281" r="15" fill="#0A6FA8" />
      <circle cx="236" cy="281" r="15" fill="#0A6FA8" />
      <circle cx="284" cy="281" r="15" fill="#0A6FA8" />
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
      <BrandMark className={markClassName} />
      <span className="text-foreground text-[1.375rem] leading-none font-semibold tracking-[-0.02em]">
        Live Chat
      </span>
    </span>
  );
}
