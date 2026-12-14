import { MicOff } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import type { RemoteParticipant } from "../call-store-types";

export function VideoTile({
  stream,
  name,
  muted,
  cameraOff,
  local,
}: {
  stream: MediaStream | null;
  name: string | null;
  muted: boolean;
  cameraOff: boolean;
  local?: boolean;
}) {
  return (
    <div className="bg-muted relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl">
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
        <div className="flex flex-col items-center gap-2">
          <Avatar name={name ?? ""} size="lg" />
          <span className="text-foreground text-sm font-medium">
            {local ? "You" : (name ?? "...")}
          </span>
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/60 to-transparent p-2">
        <span className="truncate text-xs font-medium text-white">
          {local ? "You" : (name ?? "...")}
        </span>
        {muted && (
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/50">
            <MicOff className="h-3 w-3 text-white" />
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Remote call audio is kept in its own permanently-mounted element, separate
 * from the video tiles. Turning a camera off (or never rendering a video tile
 * for a voice call) must not silence the remote participant.
 */
export function RemoteAudio({ stream }: { stream: MediaStream | null }) {
  return (
    <audio
      autoPlay
      playsInline
      className="hidden"
      ref={(node) => {
        if (node) node.srcObject = stream;
      }}
    >
      <track kind="captions" />
    </audio>
  );
}

export function VoiceStage({
  title,
  subtitle,
  remotes,
  isGroup,
  localName,
  localMuted,
}: {
  title: string;
  subtitle: string;
  remotes: RemoteParticipant[];
  isGroup: boolean;
  localName: string | null;
  localMuted: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 p-6">
      <Avatar name={title} size="lg" />
      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-foreground text-xl font-semibold">{title}</h2>
        <p className="text-muted-foreground text-sm">{subtitle}</p>
      </div>

      {isGroup && remotes.length > 0 && (
        <div className="flex max-h-40 flex-wrap items-center justify-center gap-2 overflow-y-auto">
          <span className="bg-muted text-foreground flex items-center gap-2 rounded-full px-3 py-1.5 text-sm">
            {localName ?? "You"}
            {localMuted && <MicOff className="h-3.5 w-3.5" />}
          </span>
          {remotes.map((participant) => (
            <span
              key={participant.userId}
              className="bg-muted text-foreground flex items-center gap-2 rounded-full px-3 py-1.5 text-sm"
            >
              {participant.name ?? "Guest"}
              {participant.muted && <MicOff className="h-3.5 w-3.5" />}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
