"use client";

import Link from "next/link";
import { ArrowLeft, Info, Users } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CallButtons } from "@/features/calls/call-buttons";
import { useCallActions } from "@/features/calls/call-provider";
import type { CallType } from "@/features/calls/call-store";
import type { Conversation } from "@/types/api";

function buildCallTarget(
  type: CallType,
  conversationId: string,
  conversation: Conversation | undefined
) {
  if (conversation?.isGroup) {
    return {
      type,
      conversationId,
      peerId: null,
      peerName: null,
      isGroup: true,
      conversationName: conversation.name ?? null,
    };
  }

  return {
    type,
    conversationId,
    peerId: conversation?.otherUserId ?? null,
    peerName: conversation?.name ?? null,
    isGroup: false,
    conversationName: null,
  };
}

type ChatThreadHeaderProps = {
  conversationId: string;
  conversation: Conversation | undefined;
  otherUserName: string;
  status: string | null;
  loading: boolean;
  callStatus: string;
  onOpenMembers: () => void;
};

export function ChatThreadHeader({
  conversationId,
  conversation,
  otherUserName,
  status,
  loading,
  callStatus,
  onOpenMembers,
}: ChatThreadHeaderProps) {
  const calls = useCallActions();

  return (
    <header className="border-border flex min-h-16 items-center gap-3 border-b px-4 py-2">
      <Link
        href="/chats"
        aria-label="Back"
        className="text-foreground hover:bg-accent focus-visible:ring-ring inline-flex h-11 w-11 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
      </Link>
      <div className="flex min-w-0 items-center gap-3">
        {conversation ? (
          <Avatar
            name={conversation.name ?? otherUserName}
            email={conversation.email}
            src={conversation.photoUrl}
            size="xs"
          />
        ) : (
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
        )}
        <div className="min-w-0">
          {loading ? (
            <>
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="mt-1.5 h-2.5 w-16" />
            </>
          ) : (
            <>
              <p className="text-foreground truncate text-base font-semibold">
                {otherUserName}
              </p>
              <p className="text-muted-foreground truncate text-sm">
                {conversation?.isGroup
                  ? `${conversation.participants?.length ?? 0} members`
                  : status}
              </p>
            </>
          )}
        </div>
      </div>
      <div className="ml-auto flex items-center gap-1">
        <CallButtons
          disabled={callStatus !== "idle"}
          onStart={(type) => {
            calls.startCall(
              buildCallTarget(type, conversationId, conversation)
            );
          }}
        />
        {conversation?.isGroup ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Group members"
            onClick={onOpenMembers}
          >
            <Users className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="ghost" size="icon" aria-label="Chat info" disabled>
            <Info className="h-4 w-4" />
          </Button>
        )}
      </div>
    </header>
  );
}
