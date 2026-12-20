"use client";

import { usePathname } from "next/navigation";

import { AppRail } from "@/layout/app-rail";
import { BottomNav } from "@/layout/bottom-nav";
import { SettingsSidebar } from "@/layout/settings-sidebar";
import { cn } from "@/lib/utils";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isRoot = pathname === "/settings";

  return (
    <div className="flex h-dvh flex-col">
      <div className="flex min-h-0 flex-1 overflow-hidden md:grid md:grid-cols-[72px_minmax(0,360px)_minmax(0,1fr)] xl:grid-cols-[72px_400px_minmax(0,1fr)]">
        <AppRail />
        <SettingsSidebar className={cn(!isRoot && "hidden md:flex")} />
        <main
          className={cn(
            "bg-background min-w-0 flex-1 overflow-hidden",
            isRoot && "hidden md:block"
          )}
        >
          {children}
        </main>
      </div>
      {isRoot && <BottomNav />}
    </div>
  );
}
