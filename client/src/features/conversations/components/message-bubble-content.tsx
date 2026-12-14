"use client";

import { CornerUpRight, CheckCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatMessageTime } from "@/lib/datetime";
import type { Attachment, ReplyTo } from "@/types/api";
import type { DisplayMessage } from "@/features/e2e/hooks/useDecryptedMessages";

function ReadReceipt({ readAt }: { readAt: string | null }) {
  if (!readAt) return null;
  return (
    <span
      className="text-primary-foreground/80 ml-1 inline-flex items-center"
      title={`Seen ${formatMessageTime(readAt)}`}
    >
      <CheckCheck size={12} strokeWidth={2.5} />
    </span>
  );
}

function ReplyPreview({ replyTo }: { replyTo: ReplyTo }) {
  return (
    <div className="border-primary/40 mb-0.5 flex items-start gap-1.5 rounded-md border-l-2 bg-black/5 px-2 py-1 text-xs dark:bg-white/10">
      <CornerUpRight
        className="mt-0.5 h-3 w-3 shrink-0 opacity-60"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <p className="truncate font-medium">
          {replyTo.senderName ?? "Unknown"}
        </p>
        <p className="truncate opacity-80">
          {replyTo.deleted
            ? "This message was deleted"
            : replyTo.preview || replyTo.content || "Photo or file"}
        </p>
      </div>
    </div>
  );
}

function AttachmentList({ attachments }: { attachments: Attachment[] }) {
  return (
    <>
      {attachments.map((attachment) =>
        attachment.type === "IMAGE" ? (
          <a
            key={attachment.id}
            href={attachment.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-muted block overflow-hidden rounded-lg"
            style={{
              aspectRatio:
                attachment.width && attachment.height
                  ? `${attachment.width}/${attachment.height}`
                  : "1/1",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={attachment.url}
              alt={attachment.fileName}
              width={attachment.width ?? 224}
              height={attachment.height ?? 224}
              loading="lazy"
              decoding="async"
              className="max-h-64 w-full max-w-56 object-contain transition-transform hover:scale-[1.02]"
            />
          </a>
        ) : attachment.type === "AUDIO" ? (
          // Voice notes carry no captions, so an empty <track> would be invalid.
          // oxlint-disable-next-line jsx-a11y/media-has-caption
          <audio
            key={attachment.id}
            controls
            preload="metadata"
            src={attachment.url}
            className="my-0.5 h-10 w-56 max-w-full"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <a
            key={attachment.id}
            href={attachment.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs underline underline-offset-2 opacity-90 hover:opacity-100"
            onClick={(e) => e.stopPropagation()}
          >
            {attachment.fileName}
          </a>
        )
      )}
    </>
  );
}

function MessageContent({
  message,
  isDeleted,
}: {
  message: DisplayMessage;
  isDeleted: boolean;
}) {
  if (isDeleted) {
    return (
      <p className="text-[13px] italic opacity-60">This message was deleted</p>
    );
  }

  return (
    <>
      <AttachmentList attachments={message.attachments ?? []} />
      {message.decryptionError ? (
        <p className="text-[13px] leading-relaxed italic opacity-70">
          {message.decryptionError === "keys-unavailable"
            ? "Encryption keys unavailable"
            : "Unable to decrypt"}
        </p>
      ) : message.content ? (
        <p className="leading-relaxed break-words whitespace-pre-wrap">
          {message.content}
        </p>
      ) : null}
    </>
  );
}

type MessageMetaProps = {
  createdAt: string;
  readAt: string | null;
  showNotEncrypted: boolean;
  isEdited: boolean;
  isDeleted: boolean;
  isOwn: boolean;
};

function MessageMeta({
  createdAt,
  readAt,
  showNotEncrypted,
  isEdited,
  isDeleted,
  isOwn,
}: MessageMetaProps) {
  return (
    <span
      className={cn(
        "flex items-center gap-0.5 self-end text-[10px] leading-tight",
        isOwn ? "text-primary-foreground/70" : "text-muted-foreground/70"
      )}
    >
      {formatMessageTime(createdAt)}
      {showNotEncrypted && (
        <span
          className="ml-1 rounded-sm border px-1 text-[9px] font-medium opacity-70"
          title="This message was sent without end-to-end encryption"
        >
          Not encrypted
        </span>
      )}
      {isEdited && !isDeleted && (
        <span className="italic opacity-80">· edited</span>
      )}
      {isOwn && <ReadReceipt readAt={readAt} />}
    </span>
  );
}

type MessageBodyProps = {
  message: DisplayMessage;
  isOwn: boolean;
  isGroup: boolean;
  isDeleted: boolean;
  isEdited: boolean;
  hasKeys: boolean;
};

export function MessageBody({
  message,
  isOwn,
  isGroup,
  isDeleted,
  isEdited,
  hasKeys,
}: MessageBodyProps) {
  return (
    <>
      {message.replyTo && <ReplyPreview replyTo={message.replyTo} />}

      {isGroup && !isOwn && (
        <span className="text-muted-foreground mb-0.5 text-[10px] font-semibold">
          {message.sender?.name ?? "Unknown"}
        </span>
      )}

      <MessageContent message={message} isDeleted={isDeleted} />

      <MessageMeta
        createdAt={message.createdAt}
        readAt={message.readAt}
        showNotEncrypted={hasKeys && !message.cipherMeta && !isDeleted}
        isEdited={isEdited}
        isDeleted={isDeleted}
        isOwn={isOwn}
      />
    </>
  );
}
