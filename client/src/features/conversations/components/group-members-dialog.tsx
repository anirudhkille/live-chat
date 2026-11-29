"use client";

import { Dialog } from "@/components/ui/dialog";
import { useGroupParticipants } from "../hooks/useGroupParticipants";
import { useAuthStore } from "@/store/auth-store";
import {
  AddMembersSection,
  GroupIdentityEditor,
} from "./group-identity-editor";
import {
  GroupDangerActions,
  GroupMembersList,
  LeaveGroupAction,
} from "./group-members-sections";
import type { Conversation } from "@/types/api";

export function GroupMembersDialog({
  open,
  onClose,
  conversation,
}: {
  open: boolean;
  onClose: () => void;
  conversation: Conversation;
}) {
  const currentUserId = useAuthStore((s) => s.user?.id);
  const { data: members, isLoading } = useGroupParticipants(conversation.id);

  const isAdmin = conversation.currentUserRole === "admin";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Group info"
      description={`${members?.length ?? 0} ${
        (members?.length ?? 0) === 1 ? "member" : "members"
      }`}
    >
      <GroupIdentityEditor conversation={conversation} isAdmin={isAdmin} />

      {isAdmin && (
        <AddMembersSection
          conversationId={conversation.id}
          members={members}
          currentUserId={currentUserId}
        />
      )}

      <p className="text-foreground mt-4 mb-2 text-sm font-medium">Members</p>
      <GroupMembersList
        conversationId={conversation.id}
        members={members}
        isLoading={isLoading}
        currentUserId={currentUserId}
        isAdmin={isAdmin}
      />

      {isAdmin && <GroupDangerActions conversationId={conversation.id} />}

      <LeaveGroupAction conversationId={conversation.id} />
    </Dialog>
  );
}
