"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone, Settings } from "lucide-react";

import { BrandMark } from "@/components/brand-logo";
import { Avatar } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/chats", label: "Chats", icon: MessageCircle },
  { to: "/calls", label: "Calls", icon: Phone },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppRail() {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <aside className="bg-card border-border hidden h-full w-[72px] shrink-0 flex-col items-center border-r px-2 py-4 md:flex">
      <Link
        href="/chats"
        aria-label="Live Chat home"
        className="focus-visible:ring-ring mb-6 rounded-xl focus-visible:ring-2 focus-visible:outline-none"
      >
        <BrandMark className="h-10 w-10" />
      </Link>

      <nav
        aria-label="Primary"
        className="flex w-full flex-col items-center gap-2"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = pathname === to || pathname.startsWith(`${to}/`);
          return (
            <Link
              key={to}
              href={to}
              aria-current={active ? "page" : undefined}
              className={cn(
                "focus-visible:ring-ring group flex w-full flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-14 items-center justify-center rounded-full transition-colors",
                  active
                    ? "bg-accent text-primary"
                    : "group-hover:bg-accent group-hover:text-foreground"
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              {label}
            </Link>
          );
        })}
      </nav>

      <Link
        href="/settings"
        aria-label="Your profile"
        className="focus-visible:ring-ring focus-visible:ring-offset-card mt-auto rounded-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <Avatar
          name={user?.name}
          email={user?.email}
          src={user?.avatar}
          size="sm"
        />
      </Link>
    </aside>
  );
}
