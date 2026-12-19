import { MicOff } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import type { CallStatus, RemoteParticipant } from "../call-store-types";
import { VideoTile, VoiceStage } from "./call-overlay-tiles";

function VideoGrid({
  gridClass,
  localStream,
  localName,
  localMuted,
  cameraOff,
  remotes,
}: {
  gridClass: string;
  localStream: MediaStream | null;
  localName: string | null;
  localMuted: boolean;
  cameraOff: boolean;
  remotes: RemoteParticipant[];
}) {
  return (
    <div className={`grid min-h-0 flex-1 auto-rows-fr gap-2 p-2 ${gridClass}`}>
      <VideoTile
        local
        stream={localStream}
        name={localName}
        muted={localMuted}
        cameraOff={cameraOff}
      />
      {remotes.map((participant) => (
        <VideoTile
          key={participant.userId}
          stream={participant.stream}
          name={participant.name}
          muted={participant.muted}
          cameraOff={participant.cameraOff}
        />
      ))}
    </div>
  );
}

type SpotlightView = {
  stream: MediaStream | null;
  cameraOff: boolean;
  muted: boolean;
  avatarName: string;
  speakerName: string;
};

function resolveSpotlightView(
  remote: RemoteParticipant | undefined,
  title: string
): SpotlightView {
  if (!remote) {
    return {
      stream: null,
      cameraOff: false,
      muted: false,
      avatarName: title,
      speakerName: "They",
    };
  }
  return {
    stream: remote.stream,
    cameraOff: remote.cameraOff,
    muted: remote.muted,
    avatarName: remote.name ?? title,
    speakerName: remote.name ?? "They",
  };
}

function VideoSpotlight({
  remote,
  localStream,
  title,
}: {
  remote: RemoteParticipant | undefined;
  localStream: MediaStream | null;
  title: string;
}) {
  const { stream, cameraOff, muted, avatarName, speakerName } =
    resolveSpotlightView(remote, title);

  return (
    <div className="relative flex-1 overflow-hidden">
      {stream && !cameraOff ? (
        <video
          autoPlay
          playsInline
          muted
          ref={(node) => {
            if (node) node.srcObject = stream;
          }}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="bg-muted flex h-full w-full flex-col items-center justify-center gap-3">
          <Avatar name={avatarName} size="lg" />
          <span className="text-muted-foreground text-sm">
            {cameraOff
              ? `${speakerName} turned off their camera`
              : "Connecting video..."}
          </span>
        </div>
      )}
      {localStream && (
        <video
          autoPlay
          playsInline
          muted
          ref={(node) => {
            if (node) node.srcObject = localStream;
          }}
          className="absolute right-4 bottom-24 h-40 w-28 rounded-xl object-cover shadow-lg sm:bottom-4 sm:h-48 sm:w-36"
        />
      )}
      {muted && (
        <div className="absolute top-4 left-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/50">
          <MicOff className="h-4 w-4 text-white" />
        </div>
      )}
    </div>
  );
}

export function CallStage({
  status,
  isVideo,
  showGrid,
  gridClass,
  localStream,
  localName,
  localMuted,
  cameraOff,
  remotes,
  title,
  statusLine,
  isGroup,
}: {
  status: CallStatus;
  isVideo: boolean;
  showGrid: boolean;
  gridClass: string;
  localStream: MediaStream | null;
  localName: string | null;
  localMuted: boolean;
  cameraOff: boolean;
  remotes: RemoteParticipant[];
  title: string;
  statusLine: string;
  isGroup: boolean;
}) {
  if (status === "active" && isVideo) {
    return showGrid ? (
      <VideoGrid
        gridClass={gridClass}
        localStream={localStream}
        localName={localName}
        localMuted={localMuted}
        cameraOff={cameraOff}
        remotes={remotes}
      />
    ) : (
      <VideoSpotlight
        remote={remotes[0]}
        localStream={localStream}
        title={title}
      />
    );
  }

  if (status === "active") {
    return (
      <VoiceStage
        title={title}
        subtitle={statusLine}
        remotes={remotes}
        isGroup={isGroup}
        localName={localName}
        localMuted={localMuted}
      />
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <Avatar name={title} size="lg" />
      <h2 className="text-foreground text-xl font-semibold">{title}</h2>
      <p className="text-muted-foreground text-sm">{statusLine}</p>
    </div>
  );
}
