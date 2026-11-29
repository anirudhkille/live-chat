"use client";

import dynamic from "next/dynamic";
import type { KeyboardEvent, RefObject } from "react";
import { AlertTriangle, Mic, Paperclip, Send, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { ReplyTarget } from "@/store/chat-store";
import type { PendingAttachment } from "./use-message-attachments";

const VoiceRecorder = dynamic(
  () => import("./voice-recorder").then((m) => m.VoiceRecorder),
  { ssr: false }
);

type PendingAttachmentsProps = {
  pending: PendingAttachment[];
  onRemove: (localId: string) => void;
};

export function PendingAttachments({
  pending,
  onRemove,
}: PendingAttachmentsProps) {
  if (pending.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 p-3 pb-0">
      {pending.map((item) => (
        <div key={item.localId} className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.previewUrl}
            alt={item.file.name}
            className="bg-muted h-16 w-16 rounded-md object-cover"
          />
          {item.status === "uploading" && (
            <div className="absolute inset-0 flex items-center justify-center rounded-md bg-black/50">
              <Spinner size="sm" className="text-white" />
            </div>
          )}
          {item.status === "error" && (
            <div className="absolute inset-0 flex items-center justify-center rounded-md bg-black/50">
              <AlertTriangle className="h-4 w-4 text-red-400" />
            </div>
          )}
          <button
            type="button"
            aria-label={`Remove ${item.file.name}`}
            onClick={() => onRemove(item.localId)}
            className="bg-background border-muted-foreground/30 text-muted-foreground absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-md border transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <X className="h-2.5 w-2.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

type ReplyBannerProps = {
  replyTo: ReplyTarget;
  onCancel: () => void;
};

export function ReplyBanner({ replyTo, onCancel }: ReplyBannerProps) {
  return (
    <div className="border-input/60 bg-muted/40 mx-3 mt-2 flex items-center gap-2 rounded-md border px-3 py-1.5">
      <button
        type="button"
        aria-label="Cancel reply"
        onClick={onCancel}
        className="text-muted-foreground hover:text-foreground shrink-0"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <div className="min-w-0 flex-1 truncate text-xs">
        <span className="text-foreground font-medium">
          Replying to {replyTo.senderName ?? "Unknown"}
        </span>
        <span className="text-muted-foreground ml-1 truncate">
          {replyTo.deleted
            ? "This message was deleted"
            : replyTo.preview || replyTo.content || "Photo or file"}
        </span>
      </div>
    </div>
  );
}

type ComposerFormProps = {
  conversationId: string;
  draft: string;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  fileInputRef: RefObject<HTMLInputElement | null>;
  replyToId: string | undefined;
  voiceActive: boolean;
  sendPending: boolean;
  isUploading: boolean;
  canSend: boolean;
  onDraftChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  onSend: () => void;
  onFiles: (files: FileList | null) => void;
  onVoiceOpen: () => void;
  onVoiceClose: () => void;
};

export function ComposerForm({
  conversationId,
  draft,
  textareaRef,
  fileInputRef,
  replyToId,
  voiceActive,
  sendPending,
  isUploading,
  canSend,
  onDraftChange,
  onKeyDown,
  onSend,
  onFiles,
  onVoiceOpen,
  onVoiceClose,
}: ComposerFormProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
      className="flex items-end gap-2 p-3"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => onFiles(e.target.files)}
      />

      {voiceActive ? (
        <VoiceRecorder
          conversationId={conversationId}
          replyToId={replyToId}
          onClose={onVoiceClose}
          className="bg-muted flex-1 rounded-lg p-1.5"
        />
      ) : (
        <>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Add image"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="text-muted-foreground h-10 w-10 shrink-0 rounded-md transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <Paperclip className="h-5 w-5" />
          </Button>
          <div className="bg-muted focus-within:ring-primary/20 flex flex-1 items-end gap-1 rounded-lg p-1.5 transition-shadow focus-within:ring-2">
            <textarea
              ref={textareaRef}
              value={draft}
              onChange={(e) => onDraftChange(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Message"
              rows={1}
              disabled={sendPending}
              aria-label="Message"
              className="placeholder:text-muted-foreground text-foreground min-w-0 flex-1 resize-none bg-transparent px-3 py-1 text-sm outline-none disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          {canSend ? (
            <Button
              type="submit"
              size="icon"
              aria-label="Send message"
              disabled={sendPending || isUploading}
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 w-10 shrink-0 rounded-md transition-transform duration-150 ease-out active:scale-[0.98] disabled:opacity-50"
            >
              {sendPending ? (
                <Spinner size="sm" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Record voice message"
              onClick={onVoiceOpen}
              disabled={isUploading || sendPending}
              className="text-primary-foreground hover:bg-primary/90 bg-primary h-10 w-10 shrink-0 rounded-md border-none transition-transform duration-150 ease-out active:scale-[0.98]"
            >
              <Mic className="h-5 w-5" />
            </Button>
          )}
        </>
      )}
    </form>
  );
}
