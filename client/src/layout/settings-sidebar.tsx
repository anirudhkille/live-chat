"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  ChevronRight,
  LogOut,
  Palette,
  Shield,
  User,
} from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/hooks/use-auth";
import { useLogout } from "@/hooks/use-logout";
import { cn } from "@/lib/utils";

const ITEMS = [
  { icon: User, label: "Edit profile", to: "/settings/profile" },
  { icon: Bell, label: "Notifications", to: "/settings/notifications" },
  { icon: Shield, label: "Security", to: "/settings/security" },
  { icon: Palette, label: "Appearance", to: "/settings/appearance" },
] as const;

export function SettingsSidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const logout = useLogout();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <aside
      className={cn(
        "bg-card border-border flex h-full w-full flex-col border-r",
        className
      )}
    >
      <h1 className="text-foreground px-5 pt-5 pb-4 text-[28px] leading-8 font-bold tracking-tight">
        Settings
      </h1>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-4">
        <div className="flex items-center gap-3 px-2.5 py-3">
          <Avatar
            name={user?.name}
            email={user?.email}
            src={user?.avatar}
            size="md"
          />
          <div className="min-w-0">
            <p className="text-foreground truncate text-[15px] font-semibold">
              {user?.name}
            </p>
            <p className="text-muted-foreground truncate text-sm">
              {user?.email}
            </p>
          </div>
        </div>

        <nav aria-label="Settings" className="mt-2 flex flex-col gap-1">
          {ITEMS.map(({ icon: Icon, label, to }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                href={to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "focus-visible:ring-ring flex min-h-14 items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none",
                  active
                    ? "bg-accent text-foreground"
                    : "text-foreground hover:bg-secondary"
                )}
              >
                <span className="bg-accent text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <span className="flex-1 text-[15px] font-medium">{label}</span>
                <ChevronRight
                  className="text-muted-foreground h-4 w-4"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          disabled={logout.isPending}
          className="text-destructive hover:bg-destructive/10 focus-visible:ring-ring mt-auto flex min-h-11 w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[15px] font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none disabled:opacity-60"
        >
          {logout.isPending ? (
            <Spinner size="sm" />
          ) : (
            <LogOut className="h-5 w-5" aria-hidden="true" />
          )}
          Log out
        </button>
      </div>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Log out?"
        description="You'll need to log in again to access your chats."
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={logout.isPending}
              onClick={() => {
                setConfirmOpen(false);
                logout.mutate();
              }}
            >
              {logout.isPending ? <Spinner size="sm" /> : "Log out"}
            </Button>
          </>
        }
      />
    </aside>
  );
}
