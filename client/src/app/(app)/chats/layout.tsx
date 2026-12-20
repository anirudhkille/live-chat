"use client";

import { usePathname } from "next/navigation";

import { AppRail } from "@/layout/app-rail";
import { BottomNav } from "@/layout/bottom-nav";
import { Sidebar } from "@/layout/sidebar";
import { cn } from "@/lib/utils";

export default function ChatsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isRoot = pathname === "/chats";

  return (
    <div className="flex h-dvh flex-col">
      <div className="flex min-h-0 flex-1 overflow-hidden md:grid md:grid-cols-[72px_minmax(0,360px)_minmax(0,1fr)] xl:grid-cols-[72px_400px_minmax(0,1fr)]">
        <AppRail />
        <Sidebar className={cn(!isRoot && "hidden md:flex")} />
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
