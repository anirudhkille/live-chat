import { toLastMessagePreview } from "../message/message.mapper.js";

export const toParticipants = (participants) =>
  (participants ?? []).map((p) => ({
    id: p.userId,
    name: p.user.name,
    avatar: p.user.avatar,
    role: p.role,
  }));

const findParticipants = (conversation, userId) => ({
  otherUser: conversation.participants.find((p) => p.userId !== userId),
  me: conversation.participants.find((p) => p.userId === userId),
});

const directPeerFields = (otherUser) => ({
  name: otherUser?.user?.name || null,
  photoUrl: otherUser?.user?.avatar,
  email: otherUser?.user?.email ?? null,
});

const peerPresence = (otherUser, isGroup) => {
  if (isGroup) return { isOnline: null, lastOnlineAt: null };
  if (!otherUser?.user?.showOnline) {
    return { isOnline: false, lastOnlineAt: null };
  }
  return {
    isOnline: otherUser.user.isOnline ?? false,
    lastOnlineAt: otherUser.user.lastOnlineAt ?? null,
  };
};

const peerIdentityFields = (conversation, peer, isGroup) => ({
  name: isGroup ? conversation.name : peer.name,
  photoUrl: isGroup ? conversation.photoUrl : peer.photoUrl,
  email: isGroup ? null : peer.email,
});

const viewerFields = (conversation, me) => ({
  currentUserRole: me?.role ?? null,
  unreadCount: conversation.unreadCount ?? 0,
});

const participantsField = (conversation, isGroup) =>
  isGroup ? toParticipants(conversation.participants) : [];

export const toConversationResponse = (conversation, userId) => {
  const isGroup = Boolean(conversation.isGroup);
  const { otherUser, me } = findParticipants(conversation, userId);
  const peer = directPeerFields(otherUser);
  const presence = peerPresence(otherUser, isGroup);
  return {
    id: conversation.id,
    isGroup,
    ...peerIdentityFields(conversation, peer, isGroup),
    otherUserId: otherUser?.userId ?? null,
    ...presence,
    ...viewerFields(conversation, me),
    participants: participantsField(conversation, isGroup),
    lastMessage: toLastMessagePreview(conversation.messages?.[0]),
  };
};
