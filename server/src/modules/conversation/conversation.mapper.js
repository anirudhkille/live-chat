import { toLastMessagePreview } from "../message/message.mapper.js";

export const toParticipants = (participants) =>
  (participants ?? []).map((p) => ({
    id: p.userId,
    name: p.user.name,
    avatar: p.user.avatar,
    role: p.role,
  }));

const peerIdentityFields = (conversation, peer, isGroup) => ({
  name: isGroup ? conversation.name : peer?.name || null,
  photoUrl: isGroup ? conversation.photoUrl : peer?.avatar,
  email: isGroup ? null : (peer?.email ?? null),
});

const peerPresence = (peer, isGroup) => {
  if (isGroup) return { isOnline: null, lastOnlineAt: null };
  if (!peer?.showOnline) {
    return { isOnline: false, lastOnlineAt: null };
  }
  return {
    isOnline: peer.isOnline ?? false,
    lastOnlineAt: peer.lastOnlineAt ?? null,
  };
};

export const toConversationResponse = (conversation, userId) => {
  const isGroup = Boolean(conversation.isGroup);
  const otherUser = conversation.participants.find((p) => p.userId !== userId);
  const me = conversation.participants.find((p) => p.userId === userId);
  const peer = otherUser?.user;

  return {
    id: conversation.id,
    isGroup,
    ...peerIdentityFields(conversation, peer, isGroup),
    otherUserId: otherUser?.userId ?? null,
    ...peerPresence(peer, isGroup),
    currentUserRole: me?.role ?? null,
    unreadCount: conversation.unreadCount ?? 0,
    participants: isGroup ? toParticipants(conversation.participants) : [],
    lastMessage: toLastMessagePreview(conversation.messages?.[0]),
  };
};
