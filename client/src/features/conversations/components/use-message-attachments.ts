"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  uploadAttachment,
  validateAttachmentFile,
} from "@/features/attachments/api/attachment-api";

const MAX_PENDING_ATTACHMENTS = 4;

export type PendingAttachment = {
  localId: string;
  file: File;
  previewUrl: string;
  attachmentId: string | null;
  status: "uploading" | "ready" | "error";
};

function withAttachmentReady(
  pending: PendingAttachment[],
  localId: string,
  attachmentId: string
) {
  return pending.map((item) =>
    item.localId === localId
      ? { ...item, attachmentId, status: "ready" as const }
      : item
  );
}

function withAttachmentError(pending: PendingAttachment[], localId: string) {
  return pending.map((item) =>
    item.localId === localId ? { ...item, status: "error" as const } : item
  );
}

export function useMessageAttachments(
  fileInputRef: React.RefObject<HTMLInputElement | null>
) {
  const [pending, setPending] = useState<PendingAttachment[]>([]);
  const [pickerError, setPickerError] = useState<string | null>(null);
  const revokeOnUnmountRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      revokeOnUnmountRef.current.forEach((url) => URL.revokeObjectURL(url));
      revokeOnUnmountRef.current = [];
    };
  }, []);

  const uploadOne = useCallback(async (file: File, localId: string) => {
    try {
      const attachment = await uploadAttachment(file);
      setPending((prev) => withAttachmentReady(prev, localId, attachment.id));
    } catch {
      setPending((prev) => withAttachmentError(prev, localId));
    }
  }, []);

  const startAttachmentUploads = useCallback(
    (files: File[]) => {
      const remaining = Math.max(0, MAX_PENDING_ATTACHMENTS - pending.length);

      for (const file of files.slice(0, remaining)) {
        const previewUrl = URL.createObjectURL(file);
        revokeOnUnmountRef.current.push(previewUrl);
        const localId = crypto.randomUUID();
        setPending((prev) => [
          ...prev,
          {
            localId,
            file,
            previewUrl,
            attachmentId: null,
            status: "uploading",
          },
        ]);

        void uploadOne(file, localId);
      }
    },
    [pending.length, uploadOne]
  );

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files?.length) return;
      const list = Array.from(files);
      const invalid = list.find((file) => !!validateAttachmentFile(file));
      setPickerError(invalid ? validateAttachmentFile(invalid) : null);
      startAttachmentUploads(
        list.filter((file) => !validateAttachmentFile(file))
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [fileInputRef, startAttachmentUploads]
  );

  const removePending = useCallback(
    (localId: string) => {
      const item = pending.find((p) => p.localId === localId);
      if (item) URL.revokeObjectURL(item.previewUrl);
      setPending((prev) => prev.filter((p) => p.localId !== localId));
    },
    [pending]
  );

  const isUploading = pending.some((p) => p.status === "uploading");
  const readyAttachmentIds = pending
    .filter((p) => p.status === "ready" && p.attachmentId)
    .map((p) => p.attachmentId as string);

  return {
    pending,
    setPending,
    pickerError,
    isUploading,
    readyAttachmentIds,
    handleFiles,
    removePending,
  };
}
