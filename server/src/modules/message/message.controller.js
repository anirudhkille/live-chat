import { asyncHandler } from "../../utils/asyncHandler.js";
import * as messageService from "./message.service.js";
import { sendResponse } from "../../utils/response.js";

export const getMessages = asyncHandler(async (req, res) => {
  const { before, limit } = req.query;
  const { conversationId } = req.params;
  const messages = await messageService.getMessages(
    req.user.id,
    conversationId,
    before,
    limit,
  );

  sendResponse(res, 200, "Messages fetched", messages);
});

export const markMessagesRead = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const result = await messageService.markMessagesRead(
    req.user.id,
    conversationId,
  );
  sendResponse(res, 200, "Messages marked as read", result);
});

export const updateMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const { content, cipherMeta } = req.body;
  const message = await messageService.updateMessage(req.user.id, messageId, {
    content,
    cipherMeta,
  });
  sendResponse(res, 200, "Message updated", message);
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const message = await messageService.deleteMessage(req.user.id, messageId);
  sendResponse(res, 200, "Message deleted", message);
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const { content, cipherMeta, attachmentIds, replyToId, clientMessageId } =
    req.body;

  const message = await messageService.sendMessage({
    senderId: req.user.id,
    conversationId,
    content,
    cipherMeta,
    attachmentIds: Array.isArray(attachmentIds) ? attachmentIds : undefined,
    replyToId,
    clientMessageId,
  });
  sendResponse(res, 200, "Messages sent successfully", message);
});

export const toggleReaction = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const { emoji } = req.body;
  const message = await messageService.toggleReaction(
    req.user.id,
    messageId,
    emoji,
  );
  sendResponse(res, 200, "Reaction updated", message);
});
