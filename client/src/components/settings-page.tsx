import type { ReactNode } from "react";

import { SubPageHeader } from "@/components/ui/sub-page-header";

export function SettingsPage({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col">
      <SubPageHeader href="/settings" title={title} className="md:hidden" />
      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-10 md:py-10">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
          <div className="hidden flex-col gap-2 md:flex">
            <h1 className="text-foreground text-3xl font-bold tracking-tight">
              {title}
            </h1>
            {description ? (
              <p className="text-muted-foreground text-base leading-7">
                {description}
              </p>
            ) : null}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
