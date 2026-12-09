"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { useSearchUsers } from "@/features/users/hooks/useSearch";
import { useCreateConversation } from "@/features/conversations/hooks/useCreateConversation";
import { useCreateGroup } from "@/features/conversations/hooks/useCreateGroup";
import { useUploadGroupPhoto } from "@/features/conversations/hooks/useGroupAdmin";
import type { UserSummary } from "@/types/api";
import { ChatModeTabs } from "./chat-mode-tabs";
import type { NewChatMode } from "./chat-mode-tabs";
import { GroupDetailsFields } from "./group-details-fields";
import { SelectedParticipants } from "./selected-participants";
import { NewChatResults } from "./new-chat-results";
import { CreateGroupFooter } from "./create-group-footer";
import { NewChatHeader } from "./new-chat-header";

type GroupPhoto = {
  key: string;
  preview: string;
};

export default function NewChatPage() {
  const router = useRouter();
  const [mode, setMode] = useState<NewChatMode>("chat");
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 250);
  const [groupName, setGroupName] = useState("");
  const [selected, setSelected] = useState<UserSummary[]>([]);
  const [groupPhoto, setGroupPhoto] = useState<GroupPhoto | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  const groupPhotoPreview = groupPhoto?.preview;
  useEffect(() => {
    if (!groupPhotoPreview) return;
    return () => URL.revokeObjectURL(groupPhotoPreview);
  }, [groupPhotoPreview]);

  const {
    data: users,
    isLoading,
    isError,
    error,
  } = useSearchUsers(debouncedQuery, 1, 10);
  const createConversation = useCreateConversation();
  const createGroup = useCreateGroup();
  const uploadPhoto = useUploadGroupPhoto();

  const toggleSelect = (user: UserSummary) => {
    setSelected((prev) =>
      prev.some((item) => item.id === user.id)
        ? prev.filter((item) => item.id !== user.id)
        : [...prev, user]
    );
  };

  const handleClickUser = (user: UserSummary) => {
    if (mode === "group") {
      toggleSelect(user);
      return;
    }
    createConversation.mutate(user.id);
  };

  const handleCreateGroup = () => {
    if (!groupName.trim() || selected.length < 2) return;
    createGroup.mutate({
      name: groupName.trim(),
      participantIds: selected.map((user) => user.id),
      photoKey: groupPhoto?.key,
    });
  };

  const handleModeChange = (nextMode: NewChatMode) => {
    setMode(nextMode);
    setQuery("");
    setSelected([]);
  };

  const canCreateGroup = groupName.trim().length > 0 && selected.length >= 2;

  const handlePhotoSelected = (file: File | undefined) => {
    if (!file) return;
    uploadPhoto.mutate(file, {
      onSuccess: (key) => {
        setGroupPhoto({ key, preview: URL.createObjectURL(file) });
      },
    });
  };

  return (
    <div className="bg-background flex h-full flex-col">
      <NewChatHeader mode={mode} onBack={() => router.push("/chats")} />

      <ChatModeTabs mode={mode} onChange={handleModeChange} />

      {mode === "group" && (
        <GroupDetailsFields
          groupName={groupName}
          onGroupNameChange={setGroupName}
          photoPreview={groupPhoto?.preview ?? null}
          hasPhoto={!!groupPhoto}
          photoUploading={uploadPhoto.isPending}
          fileInputRef={fileInputRef}
          onPhotoSelected={handlePhotoSelected}
        />
      )}

      {mode === "group" && selected.length > 0 && (
        <SelectedParticipants users={selected} onToggle={toggleSelect} />
      )}

      <div className="p-3">
        <Input
          ref={searchInputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or email"
          aria-label="Search users"
        />
      </div>

      <NewChatResults
        mode={mode}
        query={query}
        debouncedQuery={debouncedQuery}
        users={users}
        isLoading={isLoading}
        isError={isError}
        error={error}
        selected={selected}
        createPending={createConversation.isPending || createGroup.isPending}
        onClickUser={handleClickUser}
      />

      {mode === "group" && (
        <CreateGroupFooter
          canCreate={canCreateGroup}
          isPending={createGroup.isPending}
          onCreate={handleCreateGroup}
        />
      )}
    </div>
  );
}
