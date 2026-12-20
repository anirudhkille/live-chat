"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, SquarePen, Settings } from "lucide-react";

import { ConversationList } from "@/features/conversations/components/conversation-list";
import { Avatar } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const ICON_LINK_CLASS =
  "text-muted-foreground hover:bg-accent hover:text-foreground inline-flex h-11 w-11 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";

export function Sidebar({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <aside
      className={cn("bg-card flex h-full w-full flex-col border-r", className)}
    >
      <div className="border-border flex items-center gap-2 border-b p-4">
        <Avatar
          name={user?.name}
          email={user?.email}
          src={user?.avatar}
          size="xs"
          variant="primary"
        />
        <span className="text-card-foreground min-w-0 flex-1 truncate text-sm font-medium">
          {user?.name ?? "Account"}
        </span>
        <Link href="/search" aria-label="Search" className={ICON_LINK_CLASS}>
          <Search className="h-5 w-5" aria-hidden="true" />
        </Link>
        <Link
          href="/chats/new"
          aria-label="New chat"
          className={ICON_LINK_CLASS}
        >
          <SquarePen className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>

      {children ?? <ConversationList />}

      <div className="border-border hidden items-center gap-1 border-t p-3 md:flex">
        <Link
          href="/settings"
          aria-current={pathname.startsWith("/settings") ? "page" : undefined}
          className={cn(
            "text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring flex min-h-11 flex-1 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none",
            pathname.startsWith("/settings") && "bg-accent text-foreground"
          )}
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
