"use client";

import { useEffect, type ReactNode } from "react";

import { useAuthStore } from "@/store/auth-store";
import { useCallStore } from "./call-store";
import { CallOverlayControls } from "./components/call-overlay-controls";
import { CallOverlayHeader } from "./components/call-overlay-header";
import { CallStage } from "./components/call-overlay-stage";
import { RemoteAudio } from "./components/call-overlay-tiles";
import { useElapsed } from "./hooks/useCallElapsed";
import { getCallStatusLine } from "./lib/call-status";

function getGridClass(participantCount: number) {
  if (participantCount <= 2) return "grid-cols-1 sm:grid-cols-2";
  if (participantCount <= 4) return "grid-cols-2";
  return "grid-cols-2 sm:grid-cols-3";
}

function CallOverlaySurface({
  activeVideo,
  audio,
  header,
  stage,
  controls,
}: {
  activeVideo: boolean;
  audio: ReactNode;
  header: ReactNode;
  stage: ReactNode;
  controls: ReactNode;
}) {
  if (activeVideo) {
    return (
      <div className="fixed inset-0 z-50 overflow-hidden bg-black">
        {audio}
        <div className="absolute inset-0 flex">{stage}</div>
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/50 to-transparent pb-6">
          {header}
        </div>
        <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/60 to-transparent">
          {controls}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background/95 fixed inset-0 z-50 flex flex-col backdrop-blur-sm">
      {audio}
      {header}
      {stage}
      {controls}
    </div>
  );
}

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
  const isActiveVideo = status === "active" && isVideo;
  const remotes = Object.values(remoteParticipants);
  const title = isGroup
    ? (conversationName ?? "Group call")
    : (peerName ?? remotes[0]?.name ?? peerId ?? "");
  const participantCount = remotes.length + 1;
  const showGrid = isGroup || remotes.length !== 1;
  const gridClass = getGridClass(remotes.length + 1);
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

  const audio = remotes.map((participant) => (
    <RemoteAudio
      key={`audio-${participant.userId}`}
      stream={participant.stream}
    />
  ));
  const header = (
    <CallOverlayHeader
      status={status}
      isGroup={isGroup}
      participantCount={participantCount}
      isConnecting={isConnecting}
      elapsed={elapsed}
    />
  );
  const stage = (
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
  );
  const controls = (
    <CallOverlayControls
      status={status}
      isVideo={isVideo}
      localMuted={localMuted}
      cameraOff={cameraOff}
      overlay={isActiveVideo}
      onAccept={onAccept}
      onDecline={onDecline}
      onCancel={onCancel}
      onHangup={onHangup}
      onToggleMute={onToggleMute}
      onToggleCamera={onToggleCamera}
      onClose={onClose}
    />
  );

  return (
    <CallOverlaySurface
      activeVideo={isActiveVideo}
      audio={audio}
      header={header}
      stage={stage}
      controls={controls}
    />
  );
}
