import { Text } from "@/components/app-text";
import { useCallback, useEffect, useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { conversationApi } from "@/features/conversations/api/conversation-api";
import { DECRYPTION_PENDING_TEXT } from "@/features/e2e/hooks/use-decrypted-messages";
import {
  ENCRYPTED_MESSAGE_PREVIEW,
  useDecryptedPreview,
} from "@/features/e2e/hooks/use-decrypted-preview";
import { UserAvatar } from "@/features/groups/components/user-avatar";
import { formatListTime, formatRelativeTime } from "@/lib/datetime";
import { socket } from "@/lib/socket";
import { useAuthStore } from "@/store/auth-store";
import { useAppTheme } from "@/theme/use-app-theme";
import type { Conversation, Message } from "@/types/api";

type Styles = ReturnType<typeof createStyles>;

function getLastMessagePreview(
  lastMessage: Message | null,
  decryptedPreview: string | null,
  isEncrypted: boolean,
  isPreparing: boolean,
) {
  if (!lastMessage) return null;
  if (lastMessage.deletedAt) return "This message was deleted";

  if (isEncrypted) {
    if (isPreparing) return DECRYPTION_PENDING_TEXT;
    return decryptedPreview ?? ENCRYPTED_MESSAGE_PREVIEW;
  }

  if (lastMessage.content?.trim()) return lastMessage.content;

  const attachments = lastMessage.attachments ?? [];
  const audioOnly =
    attachments.length > 0 &&
    attachments.every((attachment) => attachment.type === "AUDIO");

  if (audioOnly) return "Voice message";
  if (attachments.length > 0) return "Photo or file";
  return null;
}

function getPresence(conversation: Conversation) {
  if (conversation.isGroup) {
    const count = conversation.participants?.length ?? 0;
    return `${count} ${count === 1 ? "member" : "members"}`;
  }
  if (conversation.isOnline) return "online";
  if (conversation.lastOnlineAt) {
    return formatRelativeTime(conversation.lastOnlineAt);
  }
  return conversation.email ?? "";
}

function ConversationRow({
  conversation,
  currentUserId,
  styles,
  onPress,
}: {
  conversation: Conversation;
  currentUserId: string | null;
  styles: Styles;
  onPress: () => void;
}) {
  const peerId = conversation.isGroup ? null : conversation.otherUserId;
  const peerAvatar = conversation.isGroup
    ? conversation.photoUrl
    : (conversation.participants?.find(
        (participant) => participant.id !== currentUserId,
      )?.avatar ?? conversation.photoUrl);
  const { preview, isEncrypted, isPreparing } = useDecryptedPreview({
    message: conversation.lastMessage,
    peerId,
  });
  const lastMessage = conversation.lastMessage;
  const messagePreview = getLastMessagePreview(
    lastMessage,
    preview,
    isEncrypted,
    isPreparing,
  );
  const presence = getPresence(conversation);
  const senderName = lastMessage?.sender?.name;
  const prefix =
    lastMessage && messagePreview
      ? lastMessage.senderId === currentUserId
        ? "You: "
        : conversation.isGroup && senderName
          ? `${senderName}: `
          : ""
      : "";
  const previewText = messagePreview ? `${prefix}${messagePreview}` : presence;
  const unread = conversation.unreadCount ?? 0;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`Open chat with ${conversation.name ?? conversation.email ?? "unknown"}`}
      style={styles.row}
      onPress={onPress}
    >
      <View style={styles.avatarWrap}>
        <UserAvatar
          uri={peerAvatar}
          name={conversation.name}
          email={conversation.email}
          size={48}
        />
        {!conversation.isGroup && conversation.isOnline ? (
          <View style={styles.onlineDot} />
        ) : null}
      </View>

      <View style={styles.rowBody}>
        <View style={styles.rowTop}>
          <Text style={styles.name} numberOfLines={1}>
            {conversation.name ?? conversation.email ?? "Chat"}
          </Text>
          {lastMessage ? (
            <Text style={[styles.time, unread > 0 && styles.timeUnread]}>
              {formatListTime(lastMessage.createdAt)}
            </Text>
          ) : null}
        </View>
        <View style={styles.rowBottom}>
          <Text
            style={[styles.preview, unread > 0 && styles.previewUnread]}
            numberOfLines={1}
          >
            {previewText}
          </Text>
          {unread > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {unread > 99 ? "99+" : String(unread)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ConversationsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((state) => state.user?.id ?? null);
  const { palette } = useAppTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const { data, isLoading, isRefetching, error, refetch } = useQuery({
    queryKey: ["conversations"],
    queryFn: conversationApi.list,
    staleTime: 10_000,
  });

  useEffect(() => {
    const invalidate = () => {
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
    };

    socket.on("new-message", invalidate);
    socket.on("message-deleted", invalidate);
    socket.on("messages-read", invalidate);
    socket.on("conversation-updated", invalidate);
    socket.on("removed-from-group", invalidate);

    return () => {
      socket.off("new-message", invalidate);
      socket.off("message-deleted", invalidate);
      socket.off("messages-read", invalidate);
      socket.off("conversation-updated", invalidate);
      socket.off("removed-from-group", invalidate);
    };
  }, [queryClient]);

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={palette.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center} accessibilityRole="alert">
        <Text style={styles.emptyTitle}>Failed to load conversations</Text>
        <Text style={styles.emptyText}>
          Check your connection and try again.
        </Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => void refetch()}
          accessibilityRole="button"
          accessibilityLabel="Try again"
        >
          <Text style={styles.retryText}>Try again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      data={data ?? []}
      keyExtractor={(item) => item.id}
      refreshing={isRefetching}
      onRefresh={() => void refetch()}
      renderItem={({ item }) => (
        <ConversationRow
          conversation={item}
          currentUserId={currentUserId}
          styles={styles}
          onPress={() => router.push(`/chat/${item.id}`)}
        />
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No conversations yet</Text>
          <Text style={styles.emptyText}>
            Find someone to start a new chat.
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => router.push("/search")}
            accessibilityRole="button"
            accessibilityLabel="New chat"
          >
            <Text style={styles.retryText}>New chat</Text>
          </TouchableOpacity>
        </View>
      }
      contentContainerStyle={styles.list}
      style={styles.container}
    />
  );
}

const createStyles = (palette: ReturnType<typeof useAppTheme>["palette"]) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: palette.background },
    center: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: palette.background,
      padding: 24,
    },
    list: { paddingVertical: 4 },
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: 72,
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 12,
    },
    avatarWrap: { position: "relative" },
    onlineDot: {
      position: "absolute",
      right: 0,
      bottom: 0,
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: palette.success,
      borderWidth: 2,
      borderColor: palette.background,
    },
    rowBody: { flex: 1, minWidth: 0 },
    rowTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    rowBottom: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      marginTop: 4,
    },
    name: {
      flex: 1,
      color: palette.text,
      fontSize: 16,
      fontWeight: "600",
    },
    time: { color: palette.textMuted, fontSize: 12 },
    timeUnread: { color: palette.primary, fontWeight: "600" },
    preview: {
      flex: 1,
      color: palette.textMuted,
      fontSize: 14,
      lineHeight: 20,
    },
    previewUnread: { color: palette.text, fontWeight: "600" },
    badge: {
      minWidth: 22,
      height: 22,
      borderRadius: 999,
      paddingHorizontal: 6,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: palette.primary,
    },
    badgeText: {
      color: palette.primaryText,
      fontSize: 12,
      fontWeight: "600",
    },
    separator: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: palette.divider,
      marginLeft: 76,
    },
    empty: {
      alignItems: "center",
      paddingTop: 72,
      paddingHorizontal: 32,
      gap: 8,
    },
    emptyTitle: {
      color: palette.text,
      fontSize: 18,
      fontWeight: "600",
      textAlign: "center",
    },
    emptyText: {
      color: palette.textMuted,
      fontSize: 16,
      lineHeight: 24,
      textAlign: "center",
      marginBottom: 8,
    },
    retryButton: {
      marginTop: 8,
      minHeight: 44,
      justifyContent: "center",
      backgroundColor: palette.primary,
      borderRadius: 12,
      paddingHorizontal: 20,
      paddingVertical: 10,
    },
    retryText: { color: palette.primaryText, fontSize: 16, fontWeight: "600" },
  });
