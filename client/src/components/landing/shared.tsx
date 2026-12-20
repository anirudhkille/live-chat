import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="bg-accent text-accent-foreground inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
      {children}
    </span>
  );
}

export function PreviewAvatar({
  initials,
  className,
}: {
  initials: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
        className
      )}
    >
      {initials}
    </span>
  );
}
