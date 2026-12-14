"use client";

import type { RefObject } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EDIT_MAX_LENGTH } from "./message-bubble-helpers";

type EditMessageDialogProps = {
  open: boolean;
  draft: string;
  error: string | null;
  saving: boolean;
  canSave: boolean;
  originalContent: string;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onClose: () => void;
  onDraftChange: (value: string) => void;
  onSave: () => void;
};

export function EditMessageDialog({
  open,
  draft,
  error,
  saving,
  canSave,
  originalContent,
  textareaRef,
  onClose,
  onDraftChange,
  onSave,
}: EditMessageDialogProps) {
  const trimmed = draft.trim();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Edit message"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={onSave}
            disabled={
              !canSave || !trimmed || trimmed === originalContent || saving
            }
          >
            {saving ? "Saving…" : "Save"}
          </Button>
        </>
      }
    >
      <div className="space-y-1.5">
        {error && <p className="text-destructive text-xs">{error}</p>}
        <textarea
          ref={textareaRef}
          value={draft}
          onChange={(e) =>
            onDraftChange(e.target.value.slice(0, EDIT_MAX_LENGTH))
          }
          rows={4}
          maxLength={EDIT_MAX_LENGTH}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              onSave();
            }
          }}
          className="bg-background text-foreground focus:border-primary focus:ring-primary w-full resize-none rounded-md border p-2.5 text-sm transition-colors outline-none focus:ring-1"
        />
        <div className="text-muted-foreground flex items-center justify-between text-[11px]">
          <span>Enter to save · Shift + Enter for a new line</span>
          <span className="tabular-nums">
            {draft.length}/{EDIT_MAX_LENGTH}
          </span>
        </div>
      </div>
    </Dialog>
  );
}
