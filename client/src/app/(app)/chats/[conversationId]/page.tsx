"use client";

import { use, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  joinConversationRoom,
  leaveConversationRoom,
  socket,
} from "@/lib/socket";
import { MessageList } from "@/features/conversations/components/message-list";
import { MessageInput } from "@/features/conversations/components/message-input";
import { useConversationWithMessages } from "@/features/conversations/hooks/useConversationWithMessages";
import { useCallStore } from "@/features/calls/call-store";
import type { Conversation } from "@/types/api";
import { ChatThreadHeader } from "./chat-thread-header";
import { useChatThreadStatus } from "./use-chat-thread-status";

function getOtherUserName(conversation: Conversation | undefined) {
  return conversation?.name ?? conversation?.email ?? "Unknown";
}

function getConversationView(conversation: Conversation | undefined) {
  return {
    isGroup: conversation?.isGroup ?? false,
    peerId: conversation?.otherUserId ?? null,
    participantIds: conversation?.participants?.map(
      (participant) => participant.id
    ),
  };
}

const GroupMembersDialog = dynamic(
  () =>
    import("@/features/conversations/components/group-members-dialog").then(
      (m) => m.GroupMembersDialog
    ),
  { ssr: false }
);

export default function ChatThreadPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const [membersOpen, setMembersOpen] = useState(false);
  const { conversationId } = use(params);

  const { data: conversationData, isLoading: loadingConversation } =
    useConversationWithMessages(conversationId);
  const conversation = conversationData?.conversation;

  const { status, clearTypingTimeout } = useChatThreadStatus({
    conversation,
    conversationId,
  });
  const callStatus = useCallStore((s) => s.status);

  const otherUserName = getOtherUserName(conversation);
  const { isGroup, peerId, participantIds } = getConversationView(conversation);

  useEffect(() => {
    socket.connect();
    joinConversationRoom(conversationId);

    return () => {
      leaveConversationRoom(conversationId);
      clearTypingTimeout();
    };
  }, [conversationId, clearTypingTimeout]);

  return (
    <div className="bg-background flex h-full min-w-0 flex-1 flex-col">
      <ChatThreadHeader
        conversationId={conversationId}
        conversation={conversation}
        otherUserName={otherUserName}
        status={status}
        loading={loadingConversation}
        callStatus={callStatus}
        onOpenMembers={() => setMembersOpen(true)}
      />

      <MessageList
        conversationId={conversationId}
        peerId={peerId}
        isGroup={isGroup}
        participantIds={participantIds}
        initialMessages={conversationData?.messages}
      />

      <MessageInput
        key={conversationId}
        conversationId={conversationId}
        peerId={peerId}
        isGroup={isGroup}
        participantIds={participantIds}
      />

      {isGroup && conversation && (
        <GroupMembersDialog
          open={membersOpen}
          onClose={() => setMembersOpen(false)}
          conversation={conversation}
        />
      )}
    </div>
  );
}
