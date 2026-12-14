"use client";

import { useEffect } from "react";

import { useAuthStore } from "@/store/auth-store";
import { useCallStore } from "./call-store";
import { CallOverlayControls } from "./components/call-overlay-controls";
import { CallOverlayHeader } from "./components/call-overlay-header";
import { CallStage } from "./components/call-overlay-stage";
import { RemoteAudio } from "./components/call-overlay-tiles";
import { useElapsed } from "./hooks/useCallElapsed";
import { getCallStatusLine } from "./lib/call-status";

export function CallOverlay({
  onAccept,
  onDecline,
  onCancel,
  onHangup,
  onToggleMute,
  onToggleCamera,
  onClose,
}: {
  onAccept: () => void;
  onDecline: () => void;
  onCancel: () => void;
  onHangup: () => void;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onClose: () => void;
}) {
  const status = useCallStore((s) => s.status);
  const type = useCallStore((s) => s.type);
  const pending = useCallStore((s) => s.pending);
  const peerName = useCallStore((s) => s.peerName);
  const peerId = useCallStore((s) => s.peerId);
  const isGroup = useCallStore((s) => s.isGroup);
  const conversationName = useCallStore((s) => s.conversationName);
  const startedAt = useCallStore((s) => s.startedAt);
  const endReason = useCallStore((s) => s.endReason);
  const isConnecting = useCallStore((s) => s.isConnecting);
  const localStream = useCallStore((s) => s.localStream);
  const localMuted = useCallStore((s) => s.localMuted);
  const cameraOff = useCallStore((s) => s.cameraOff);
  const remoteParticipants = useCallStore((s) => s.remoteParticipants);
  const localName = useAuthStore((s) => s.user?.name ?? null);
  const elapsed = useElapsed(status === "active" ? startedAt : null);

  useEffect(() => {
    if (status !== "ended") return;
    const id = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(id);
  }, [status, onClose]);

  if (status === "idle") return null;

  const isVideo = type === "video";
  const remotes = Object.values(remoteParticipants);
  const title = isGroup
    ? (conversationName ?? "Group call")
    : (peerName ?? remotes[0]?.name ?? peerId ?? "");
  const participantCount = remotes.length + 1;
  const showGrid = isGroup || remotes.length !== 1;
  const gridClass =
    remotes.length + 1 <= 2
      ? "grid-cols-1 sm:grid-cols-2"
      : remotes.length + 1 <= 4
        ? "grid-cols-2"
        : "grid-cols-2 sm:grid-cols-3";
  const statusLine = getCallStatusLine({
    status,
    pending,
    peerName,
    isGroup,
    isVideo,
    isConnecting,
    elapsed,
    endReason,
  });

  return (
    <div className="bg-background/95 fixed inset-0 z-50 flex flex-col backdrop-blur-sm">
      {remotes.map((participant) => (
        <RemoteAudio
          key={`audio-${participant.userId}`}
          stream={participant.stream}
        />
      ))}
      <CallOverlayHeader
        status={status}
        isGroup={isGroup}
        participantCount={participantCount}
        isConnecting={isConnecting}
        elapsed={elapsed}
      />
      <CallStage
        status={status}
        isVideo={isVideo}
        showGrid={showGrid}
        gridClass={gridClass}
        localStream={localStream}
        localName={localName}
        localMuted={localMuted}
        cameraOff={cameraOff}
        remotes={remotes}
        title={title}
        statusLine={statusLine}
        isGroup={isGroup}
      />
      <CallOverlayControls
        status={status}
        isVideo={isVideo}
        localMuted={localMuted}
        cameraOff={cameraOff}
        onAccept={onAccept}
        onDecline={onDecline}
        onCancel={onCancel}
        onHangup={onHangup}
        onToggleMute={onToggleMute}
        onToggleCamera={onToggleCamera}
        onClose={onClose}
      />
    </div>
  );
}
