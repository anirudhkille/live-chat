"use client";

import { Camera } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

type GroupDetailsFieldsProps = {
  groupName: string;
  onGroupNameChange: (value: string) => void;
  photoPreview: string | null;
  hasPhoto: boolean;
  photoUploading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onPhotoSelected: (file: File | undefined) => void;
};

export function GroupDetailsFields({
  groupName,
  onGroupNameChange,
  photoPreview,
  hasPhoto,
  photoUploading,
  fileInputRef,
  onPhotoSelected,
}: GroupDetailsFieldsProps) {
  return (
    <div className="space-y-2 p-3 pb-0">
      <Input
        value={groupName}
        onChange={(event) => onGroupNameChange(event.target.value)}
        placeholder="Group name"
        aria-label="Group name"
      />
      <div className="flex items-center gap-3">
        <Avatar
          name={groupName || "Group"}
          src={photoPreview}
          size="md"
          variant="primary"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={photoUploading}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors disabled:opacity-50"
        >
          {photoUploading ? (
            <Spinner size="sm" />
          ) : (
            <Camera className="h-4 w-4" />
          )}
          {hasPhoto ? "Change photo" : "Add group photo"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            onPhotoSelected(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
