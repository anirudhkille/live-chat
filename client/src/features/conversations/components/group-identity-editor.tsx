"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Pencil, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useAddGroupParticipants } from "../hooks/useAddGroupParticipants";
import { useSearchUsers } from "@/features/users/hooks/useSearch";
import { useUpdateGroup, useUploadGroupPhoto } from "../hooks/useGroupAdmin";
import type { Conversation, GroupParticipant } from "@/types/api";

export function GroupIdentityEditor({
  conversation,
  isAdmin,
}: {
  conversation: Conversation;
  isAdmin: boolean;
}) {
  const updateGroup = useUpdateGroup(conversation.id);
  const uploadPhoto = useUploadGroupPhoto();

  const [editingName, setEditingName] = useState(false);
  const [groupName, setGroupName] = useState(conversation.name ?? "");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingName) nameInputRef.current?.focus();
  }, [editingName]);

  const handleSaveName = () => {
    const trimmed = groupName.trim();
    if (!trimmed) return;
    updateGroup.mutate(
      { name: trimmed },
      {
        onSuccess: () => {
          toast.success("Group name updated");
          setEditingName(false);
        },
      }
    );
  };

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    uploadPhoto.mutate(file, {
      onSuccess: (key) => {
        updateGroup.mutate({ photoKey: key });
      },
    });
  };

  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <div className="relative">
        <Avatar
          name={conversation.name ?? undefined}
          src={conversation.photoUrl}
          size="lg"
          variant="primary"
        />
        {isAdmin && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadPhoto.isPending}
            aria-label="Change group photo"
            className="bg-card absolute right-0 bottom-0 flex h-7 w-7 items-center justify-center rounded-full border"
          >
            {uploadPhoto.isPending ? (
              <Spinner size="xs" />
            ) : (
              <Camera className="text-muted-foreground h-3.5 w-3.5" />
            )}
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            handleFileSelected(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      {editingName ? (
        <div className="flex w-full items-center gap-2">
          <Input
            ref={nameInputRef}
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            disabled={updateGroup.isPending}
          />
          <Button
            size="sm"
            onClick={handleSaveName}
            disabled={updateGroup.isPending}
          >
            Save
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setEditingName(false);
              setGroupName(conversation.name ?? "");
            }}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <span className="text-foreground text-lg font-medium">
            {conversation.name}
          </span>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setEditingName(true)}
              aria-label="Edit group name"
              className="text-muted-foreground hover:text-foreground"
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function AddMembersSection({
  conversationId,
  members,
  currentUserId,
}: {
  conversationId: string;
  members: GroupParticipant[] | undefined;
  currentUserId: string | undefined;
}) {
  const addMembers = useAddGroupParticipants(conversationId);
  const [query, setQuery] = useState("");
  const { data: results, isLoading: searching } = useSearchUsers(query, 1, 8);

  const memberIds = new Set((members ?? []).map((member) => member.id));
  const addableUsers = (results ?? []).filter(
    (user) => user.id !== currentUserId && !memberIds.has(user.id)
  );

  const handleAdd = (userId: string) => {
    addMembers.mutate([userId], {
      onSuccess: () => toast.success("Member added"),
    });
  };

  return (
    <div className="mt-4 grid gap-2">
      <p className="text-foreground mb-1 text-sm font-medium">Add members</p>
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by name or email"
        aria-label="Search users to add"
      />
      <div className="max-h-32 overflow-y-auto">
        {query.trim().length >= 2 ? (
          searching ? (
            <div className="flex justify-center py-2">
              <Spinner size="sm" className="text-muted-foreground" />
            </div>
          ) : addableUsers.length === 0 ? (
            <p className="text-muted-foreground text-xs">
              Everyone is already a member.
            </p>
          ) : (
            addableUsers.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => handleAdd(user.id)}
                disabled={addMembers.isPending}
                className="hover:bg-accent flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors disabled:opacity-50"
              >
                <Avatar
                  name={user.name}
                  email={user.email}
                  src={user.avatar}
                  size="xs"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-foreground truncate font-medium">
                    {user.name ?? "Unnamed"}
                  </p>
                  <p className="text-muted-foreground truncate text-xs">
                    {user.email}
                  </p>
                </div>
                <Plus className="h-4 w-4 shrink-0" aria-hidden />
              </button>
            ))
          )
        ) : (
          <p className="text-muted-foreground text-xs">
            Search to find people to add.
          </p>
        )}
      </div>
    </div>
  );
}
