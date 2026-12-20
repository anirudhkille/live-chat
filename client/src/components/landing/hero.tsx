import Link from "next/link";
import { CheckCheck, Lock } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { Pill, PreviewAvatar } from "./shared";

const PREVIEW_CHATS = [
  {
    name: "Weekend trip",
    preview: "Cabin is booked, se...",
    badge: "3 members online",
    initials: "WT",
    selected: true,
  },
  {
    name: "Ada Lovelace",
    preview: "Sent 2 files",
    initials: "AL",
    unread: 2,
  },
  {
    name: "Design team",
    preview: "Friday review move...",
    initials: "DT",
  },
] as const;

export function ConversationPreview() {
  return (
    <div
      aria-hidden="true"
      className="bg-card overflow-hidden rounded-xl text-sm shadow-md"
    >
      <div className="grid sm:grid-cols-[minmax(0,_0.88fr)_minmax(0,_1.12fr)]">
        <div className="border-border/25 hidden flex-col border-r sm:flex">
          <p className="text-foreground px-4 pt-4 pb-2 text-xs font-semibold">
            Chats
          </p>
          <ul className="flex flex-col">
            {PREVIEW_CHATS.map((chat) => (
              <li
                key={chat.name}
                className={cn(
                  "flex items-center gap-2.5 px-4 py-2.5",
                  "selected" in chat && chat.selected && "bg-accent"
                )}
              >
                <PreviewAvatar
                  initials={chat.initials}
                  className={
                    chat.initials === "AL"
                      ? "bg-accent text-accent-foreground"
                      : chat.initials === "DT"
                        ? "bg-secondary text-secondary-foreground"
                        : "bg-success/15 text-success"
                  }
                />
                <span className="min-w-0 flex-1">
                  <span className="text-foreground block truncate text-xs font-semibold">
                    {chat.name}
                  </span>
                  <span className="text-muted-foreground block truncate text-[10px]">
                    {"badge" in chat ? chat.badge : chat.preview}
                  </span>
                </span>
                {"unread" in chat && chat.unread ? (
                  <span className="bg-primary text-primary-foreground flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold">
                    {chat.unread}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex min-h-[300px] flex-col">
          <div className="border-border/25 flex items-center gap-2.5 border-b px-4 py-3">
            <PreviewAvatar
              initials="WT"
              className="bg-success/15 text-success"
            />
            <span>
              <span className="text-foreground block text-xs font-semibold">
                Weekend trip
              </span>
              <span className="text-success block text-[10px] font-medium">
                3 members online
              </span>
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-2.5 p-4">
            <p className="bg-muted text-foreground max-w-[85%] self-start rounded-xl px-3 py-2 text-xs leading-5">
              Is Saturday still good for the cabin?
            </p>
            <p className="bg-primary text-primary-foreground max-w-[85%] self-end rounded-xl px-3 py-2 text-xs leading-5">
              Yes! Booking is confirmed.
              <span className="text-primary-foreground/80 ml-1 inline-flex items-center gap-0.5 text-[9px]">
                12:21 <CheckCheck className="h-2.5 w-2.5" />
              </span>
            </p>
            <p className="bg-muted text-foreground max-w-[85%] self-start rounded-xl px-3 py-2 text-xs leading-5">
              Perfect, see you Saturday.
            </p>
          </div>
          <div className="bg-success/15 text-success mx-4 mb-4 flex items-center gap-2 rounded-lg px-3 py-2 text-[10px] font-semibold">
            <Lock className="h-3 w-3" />
            Encrypted on this device
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-12 pb-20 lg:grid-cols-[minmax(0,_0.95fr)_minmax(0,_1.05fr)] lg:pt-20">
      <div className="flex flex-col items-start gap-5">
        <Pill>
          <Lock className="h-3.5 w-3.5" />
          Encrypted direct messages
        </Pill>
        <h1 className="text-foreground text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]">
          Private conversations,{" "}
          <span className="text-primary">without the noise.</span>
        </h1>
        <p className="text-muted-foreground max-w-md text-base leading-7 text-pretty sm:text-lg">
          Direct messages, group chats, and calls in one place, with direct
          messages encrypted on your device.
        </p>
        <div className="flex flex-col items-start gap-3">
          <Link href="/login" className={cn(buttonVariants({ size: "lg" }))}>
            Start a conversation
          </Link>
          <p className="text-muted-foreground text-xs">
            No password. We email you a six-digit code.
          </p>
        </div>
      </div>
      <ConversationPreview />
    </section>
  );
}
