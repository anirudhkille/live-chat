"use client";

import {
  CALL_FILTERS,
  CallListPane,
  type CallFilter,
} from "@/features/calls/components/call-list-pane";
import { CallDetail } from "@/features/calls/components/call-detail";
import { useCallLogs } from "@/features/calls/hooks/useCallLogs";
import { useCallActions } from "@/features/calls/call-provider";
import {
  findConversation,
  groupCalls,
  peerFor,
  peerIdFor,
  presenceLabel,
  resolveActivePeerId,
} from "@/features/calls/lib/call-history";
import { useConversations } from "@/features/conversations/hooks/useConversations";
import { useSocketEvents } from "@/hooks/useSocketEvents";
import { AppRail } from "@/layout/app-rail";
import { BottomNav } from "@/layout/bottom-nav";
import { useAuthStore } from "@/store/auth-store";
import type { CallLog } from "@/types/api";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export default function CallsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const calls = useCallActions();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const [filter, setFilter] = useState<CallFilter>(CALL_FILTERS[0]);
  const [selectedPeerId, setSelectedPeerId] = useState<string | null>(null);
  const { data: allCalls, isLoading, isError } = useCallLogs("all");
  const { data: conversations } = useConversations();

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["call-logs"] });
  };

  useSocketEvents({
    "call:ended": refresh,
    "call:rejected": refresh,
    "call:cancelled": refresh,
    "call:timed-out": refresh,
    "call:unavailable": refresh,
    "call:pending-expired": refresh,
    "call:pending-timed-out": refresh,
    "call:participants": refresh,
    "call:participant-joined": refresh,
  });

  const filteredCalls = useMemo(() => {
    const list = allCalls ?? [];
    return filter === "missed"
      ? list.filter((call) => call.status === "missed")
      : list;
  }, [allCalls, filter]);
  const groups = useMemo(
    () => groupCalls(filteredCalls, currentUserId),
    [filteredCalls, currentUserId]
  );
  const activePeerId = resolveActivePeerId(
    allCalls,
    filteredCalls,
    selectedPeerId,
    currentUserId
  );
  const recentCalls = useMemo(
    () =>
      (allCalls ?? []).filter(
        (call) => peerIdFor(call, currentUserId) === activePeerId
      ),
    [activePeerId, allCalls, currentUserId]
  );
  const selectedPeer = recentCalls[0]
    ? peerFor(recentCalls[0], currentUserId)
    : null;
  const presence = presenceLabel(
    findConversation(conversations ?? [], activePeerId)
  );

  const handleSelect = (log: CallLog) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      router.push(`/chats/${log.conversationId}`);
      return;
    }
    setSelectedPeerId(peerIdFor(log, currentUserId));
  };

  const startCall = (type: "voice" | "video") => {
    if (!selectedPeer || !recentCalls[0]) return;
    calls.startCall({
      type,
      conversationId: recentCalls[0].conversationId,
      peerId: selectedPeer.id,
      peerName: selectedPeer.name,
    });
  };

  return (
    <div className="flex h-dvh flex-col">
      <div className="flex min-h-0 flex-1 overflow-hidden md:grid md:grid-cols-[72px_minmax(0,360px)_minmax(0,1fr)] xl:grid-cols-[72px_400px_minmax(0,1fr)]">
        <AppRail />
        <CallListPane
          filter={filter}
          onFilterChange={setFilter}
          isLoading={isLoading}
          isError={isError}
          groups={groups}
          activePeerId={activePeerId}
          currentUserId={currentUserId}
          onSelect={handleSelect}
        />
        <main className="bg-background hidden min-w-0 flex-1 overflow-y-auto px-6 py-12 md:flex md:justify-center">
          <CallDetail
            peer={selectedPeer}
            calls={recentCalls}
            presence={presence}
            onCall={startCall}
          />
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
