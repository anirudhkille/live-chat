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
    <div className="space-y-4 p-4 pb-0">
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
          className="text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring focus-visible:ring-offset-background inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50"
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
