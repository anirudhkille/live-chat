import { useMutation } from "@tanstack/react-query";
import { sendMessage } from "../api/conversation-api";

export type SendMessageInput = {
  conversationId: string;
  content: string;
  attachmentIds?: string[];
  replyToId?: string;
  cipherMeta?: Record<string, unknown>;
  clientMessageId?: string;
};

export function useSendMessage() {
  return useMutation({
    mutationFn: (input: SendMessageInput) => sendMessage(input),
  });
}
