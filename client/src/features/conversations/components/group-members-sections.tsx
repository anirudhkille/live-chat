"use client";

import { useState } from "react";
import { Trash2, LogOut } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  useDeleteGroup,
  useLeaveGroup,
  useRemoveGroupParticipant,
} from "../hooks/useGroupAdmin";
import type { GroupParticipant } from "@/types/api";

export function GroupMembersList({
  conversationId,
  members,
  isLoading,
  currentUserId,
  isAdmin,
}: {
  conversationId: string;
  members: GroupParticipant[] | undefined;
  isLoading: boolean;
  currentUserId: string | undefined;
  isAdmin: boolean;
}) {
  const removeMember = useRemoveGroupParticipant(conversationId);

  const handleRemove = (userId: string) => {
    removeMember.mutate(userId);
  };

  return (
    <div className="max-h-48 space-y-0.5 overflow-y-auto">
      {isLoading ? (
        <div className="flex justify-center py-4">
          <Spinner size="sm" className="text-muted-foreground" />
        </div>
      ) : (
        (members ?? []).map((member) => (
          <MemberRow
            key={member.id}
            member={member}
            currentUserId={currentUserId}
            isAdmin={isAdmin}
            onRemove={handleRemove}
            removing={removeMember.isPending}
          />
        ))
      )}
    </div>
  );
}

function MemberRow({
  member,
  currentUserId,
  isAdmin,
  onRemove,
  removing,
}: {
  member: GroupParticipant;
  currentUserId: string | undefined;
  isAdmin: boolean;
  onRemove: (id: string) => void;
  removing: boolean;
}) {
  const isMe = member.id === currentUserId;
  return (
    <div className="flex items-center gap-2 rounded-md px-2 py-1.5">
      <Avatar
        name={member.name}
        email={member.email}
        src={member.avatar}
        size="xs"
      />
      <div className="min-w-0 flex-1">
        <p className="text-foreground truncate text-sm font-medium">
          {member.name ?? "Unnamed"}
          {isMe ? " (you)" : ""}
          {member.role === "admin" && (
            <span className="text-muted-foreground ml-1 text-xs">admin</span>
          )}
        </p>
        <p className="text-muted-foreground truncate text-xs">{member.email}</p>
      </div>
      {isAdmin && !isMe && (
        <button
          type="button"
          onClick={() => onRemove(member.id)}
          disabled={removing}
          aria-label={`Remove ${member.name ?? member.email}`}
          className="text-muted-foreground hover:text-destructive rounded-md p-1 transition-colors disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function GroupDangerActions({
  conversationId,
}: {
  conversationId: string;
}) {
  const deleteGroup = useDeleteGroup(conversationId);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <div className="mt-4 border-t pt-4">
      {!showDeleteConfirm ? (
        <Button
          variant="destructive"
          className="w-full"
          onClick={() => setShowDeleteConfirm(true)}
        >
          Delete group
        </Button>
      ) : (
        <div className="space-y-2">
          <p className="text-destructive text-xs">
            This cannot be undone. All messages will be lost.
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={() => deleteGroup.mutate()}
              disabled={deleteGroup.isPending}
            >
              {deleteGroup.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function LeaveGroupAction({
  conversationId,
}: {
  conversationId: string;
}) {
  const leaveGroup = useLeaveGroup(conversationId);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  return (
    <div className="mt-4 border-t pt-4">
      {!showLeaveConfirm ? (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setShowLeaveConfirm(true)}
        >
          <LogOut className="h-4 w-4" />
          Leave group
        </Button>
      ) : (
        <div className="space-y-2">
          <p className="text-muted-foreground text-xs">
            You will stop receiving messages from this group.
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowLeaveConfirm(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={() => leaveGroup.mutate()}
              disabled={leaveGroup.isPending}
            >
              {leaveGroup.isPending ? "Leaving..." : "Leave"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
