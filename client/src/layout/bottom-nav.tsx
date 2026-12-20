"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone, Search, Settings } from "lucide-react";

import { cn } from "@/lib/utils";

const TABS = [
  { to: "/chats", label: "Chats", icon: MessageCircle },
  { to: "/calls", label: "Calls", icon: Phone },
  { to: "/search", label: "Search", icon: Search },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="bg-card border-border flex h-16 shrink-0 items-center justify-around border-t px-2 md:hidden"
    >
      {TABS.map(({ to, label, icon: Icon }) => {
        const active =
          to === "/chats"
            ? pathname === "/chats" || pathname.startsWith("/chats/")
            : pathname === to || pathname.startsWith(`${to}/`);
        return (
          <Link
            key={to}
            href={to}
            aria-current={active ? "page" : undefined}
            className={cn(
              "focus-visible:ring-ring flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-2 text-xs font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none",
              active ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
