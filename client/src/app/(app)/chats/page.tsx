import Link from "next/link";
import { MessageCircle, SquarePen } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ChatsIndexPage() {
  return (
    <div className="bg-background flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="bg-accent text-primary flex h-20 w-20 items-center justify-center rounded-2xl">
        <MessageCircle className="h-9 w-9" aria-hidden="true" />
      </div>
      <div className="flex max-w-md flex-col gap-2">
        <h2 className="text-foreground text-2xl font-bold tracking-tight">
          Select a chat to start messaging
        </h2>
        <p className="text-muted-foreground text-base leading-7">
          Your messages are encrypted on this device. Pick a conversation or
          start a new one.
        </p>
      </div>
      <Link
        href="/chats/new"
        className={cn(buttonVariants({ size: "lg" }), "mt-2")}
      >
        <SquarePen className="h-4 w-4" aria-hidden="true" />
        New chat
      </Link>
    </div>
  );
}
