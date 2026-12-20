import { describe, expect, it } from "vitest";

import type { DisplayMessage } from "@/features/e2e/hooks/useDecryptedMessages";
import type { Attachment, MessageReaction } from "@/types/api";
import {
  attachmentPreviewLabel,
  getEditPeerId,
  getGroupKeyIds,
  hasReacted,
  isEditedMessage,
} from "./message-bubble-helpers";

const attachment = (type: Attachment["type"]): Attachment => ({
  id: `att-${type}`,
  url: "https://cdn.example.com/file",
  type,
  fileName: "file",
  fileSize: 10,
  width: null,
  height: null,
  duration: null,
  thumbnailUrl: null,
  createdAt: "2026-01-01T00:00:00.000Z",
});

const reaction = (emoji: string, userId: string): MessageReaction => ({
  id: `${emoji}-${userId}`,
  emoji,
  userId,
  user: { id: userId, name: "User" },
});

const message = (overrides: Partial<DisplayMessage>) =>
  ({
    senderId: "alice",
    receiverId: "bob",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  }) as DisplayMessage;

describe("attachmentPreviewLabel", () => {
  it("prefers trimmed content", () => {
    expect(attachmentPreviewLabel("  Hello  ", [attachment("IMAGE")])).toBe(
      "  Hello  "
    );
  });

  it("describes audio-only and mixed attachments", () => {
    expect(attachmentPreviewLabel("", [attachment("AUDIO")])).toBe(
      "Voice message"
    );
    expect(
      attachmentPreviewLabel("   ", [attachment("AUDIO"), attachment("FILE")])
    ).toBe("Photo or file");
    expect(attachmentPreviewLabel("", [attachment("IMAGE")])).toBe(
      "Photo or file"
    );
  });

  it("returns an empty label when there is no content or attachment", () => {
    expect(attachmentPreviewLabel("", [])).toBe("");
    expect(attachmentPreviewLabel(null, undefined)).toBe("");
  });
});

describe("hasReacted", () => {
  it("matches reactions by emoji and user", () => {
    const reactions = [reaction("👍", "alice"), reaction("❤️", "bob")];
    expect(hasReacted(reactions, "👍", "alice")).toBe(true);
    expect(hasReacted(reactions, "👍", "bob")).toBe(false);
    expect(hasReacted(reactions, "😂", "alice")).toBe(false);
  });

  it("returns false without a current user", () => {
    expect(hasReacted([reaction("👍", "alice")], "👍", undefined)).toBe(false);
    expect(hasReacted(undefined, "👍", "alice")).toBe(false);
  });
});

describe("isEditedMessage", () => {
  it("ignores small timestamp differences and missing updated times", () => {
    expect(isEditedMessage(message({ updatedAt: undefined }))).toBe(false);
    expect(
      isEditedMessage(message({ updatedAt: "2026-01-01T00:00:01.000Z" }))
    ).toBe(false);
  });

  it("detects updates more than a second after creation", () => {
    expect(
      isEditedMessage(message({ updatedAt: "2026-01-01T00:00:01.001Z" }))
    ).toBe(true);
  });
});

describe("getEditPeerId", () => {
  it("returns the other participant for direct messages", () => {
    expect(getEditPeerId(message({}), "alice", false)).toBe("bob");
    expect(getEditPeerId(message({}), "bob", false)).toBe("alice");
  });

  it("has no single peer for group messages", () => {
    expect(getEditPeerId(message({}), "alice", true)).toBeNull();
  });
});

describe("getGroupKeyIds", () => {
  it("returns other group participants only for encrypted group messages", () => {
    expect(
      getGroupKeyIds(true, true, ["alice", "bob", "carol"], "alice")
    ).toEqual(["bob", "carol"]);
    expect(getGroupKeyIds(false, true, ["alice", "bob"], "alice")).toEqual([]);
    expect(getGroupKeyIds(true, false, ["alice", "bob"], "alice")).toEqual([]);
    expect(getGroupKeyIds(true, true, undefined, "alice")).toEqual([]);
  });
});
