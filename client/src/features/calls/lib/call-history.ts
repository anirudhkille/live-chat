import type { CallLog, Conversation } from "@/types/api";
import { dayKey, dayLabel } from "@/lib/datetime";

export type CallGroupItem = { log: CallLog; count: number };
export type CallGroup = { key: string; label: string; data: CallGroupItem[] };

export function peerIdFor(log: CallLog, currentUserId?: string) {
  return log.callerId === currentUserId ? log.calleeId : log.callerId;
}

export function peerFor(log: CallLog, currentUserId?: string) {
  return log.callerId === currentUserId ? log.callee : log.caller;
}

export function groupCalls(calls: CallLog[], currentUserId?: string) {
  const groups: CallGroup[] = [];
  for (const call of calls) {
    const key = dayKey(call.startedAt);
    let group = groups.find((item) => item.key === key);
    if (!group) {
      group = { key, label: dayLabel(call.startedAt), data: [] };
      groups.push(group);
    }
    const last = group.data[group.data.length - 1];
    if (
      last &&
      peerIdFor(last.log, currentUserId) === peerIdFor(call, currentUserId) &&
      last.log.status === call.status
    ) {
      last.count += 1;
    } else {
      group.data.push({ log: call, count: 1 });
    }
  }
  return groups;
}

export function resolveActivePeerId(
  allCalls: CallLog[] | undefined,
  filteredCalls: CallLog[],
  selectedPeerId: string | null,
  currentUserId?: string
) {
  const calls = allCalls ?? [];
  if (
    selectedPeerId &&
    calls.some((call) => peerIdFor(call, currentUserId) === selectedPeerId)
  ) {
    return selectedPeerId;
  }
  const first = filteredCalls[0] ?? calls[0];
  return first ? peerIdFor(first, currentUserId) : null;
}

export function findConversation(
  conversations: Conversation[],
  peerId: string | null
) {
  if (!peerId) return undefined;
  return conversations.find(
    (conversation) =>
      conversation.otherUserId === peerId ||
      conversation.participants?.some(
        (participant) => participant.id === peerId
      )
  );
}

export function presenceLabel(conversation: Conversation | undefined) {
  if (!conversation) return null;
  if (conversation.isOnline) return "Online";
  if (conversation.lastOnlineAt) return "Offline";
  return null;
}
