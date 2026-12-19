import { Mic, MicOff, PhoneOff, Phone, Video, VideoOff, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { CallStatus } from "../call-store-types";

function IncomingControls({
  onDecline,
  onAccept,
}: {
  onDecline: () => void;
  onAccept: () => void;
}) {
  return (
    <>
      <Button
        variant="destructive"
        size="icon"
        className="h-14 w-14 rounded-full"
        aria-label="Decline call"
        onClick={onDecline}
      >
        <PhoneOff className="h-6 w-6" />
      </Button>
      <Button
        size="icon"
        className="h-14 w-14 rounded-full bg-green-600 text-white hover:bg-green-700"
        aria-label="Accept call"
        onClick={onAccept}
      >
        <Phone className="h-6 w-6" />
      </Button>
    </>
  );
}

function OutgoingControls({ onCancel }: { onCancel: () => void }) {
  return (
    <Button
      variant="destructive"
      size="icon"
      className="h-14 w-14 rounded-full"
      aria-label="Cancel call"
      onClick={onCancel}
    >
      <PhoneOff className="h-6 w-6" />
    </Button>
  );
}

function ActiveControls({
  isVideo,
  localMuted,
  cameraOff,
  onToggleMute,
  onToggleCamera,
  onHangup,
}: {
  isVideo: boolean;
  localMuted: boolean;
  cameraOff: boolean;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onHangup: () => void;
}) {
  return (
    <>
      <Button
        variant="secondary"
        size="icon"
        className="h-14 w-14 rounded-full"
        aria-label={localMuted ? "Unmute" : "Mute"}
        onClick={onToggleMute}
      >
        {localMuted ? (
          <MicOff className="h-6 w-6" />
        ) : (
          <Mic className="h-6 w-6" />
        )}
      </Button>
      {isVideo && (
        <Button
          variant="secondary"
          size="icon"
          className="h-14 w-14 rounded-full"
          aria-label={cameraOff ? "Turn camera on" : "Turn camera off"}
          onClick={onToggleCamera}
        >
          {cameraOff ? (
            <VideoOff className="h-6 w-6" />
          ) : (
            <Video className="h-6 w-6" />
          )}
        </Button>
      )}
      <Button
        variant="destructive"
        size="icon"
        className="h-14 w-14 rounded-full"
        aria-label="Hang up"
        onClick={onHangup}
      >
        <PhoneOff className="h-6 w-6" />
      </Button>
    </>
  );
}

function EndedControl({ onClose }: { onClose: () => void }) {
  return (
    <Button
      size="icon"
      className="h-14 w-14 rounded-full"
      aria-label="Close"
      onClick={onClose}
    >
      <X className="h-6 w-6" />
    </Button>
  );
}

export function CallOverlayControls({
  status,
  isVideo,
  localMuted,
  cameraOff,
  overlay = false,
  onAccept,
  onDecline,
  onCancel,
  onHangup,
  onToggleMute,
  onToggleCamera,
  onClose,
}: {
  status: CallStatus;
  isVideo: boolean;
  localMuted: boolean;
  cameraOff: boolean;
  overlay?: boolean;
  onAccept: () => void;
  onDecline: () => void;
  onCancel: () => void;
  onHangup: () => void;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onClose: () => void;
}) {
  return (
    <div
      className={
        overlay
          ? "flex items-center justify-center gap-4 p-4 pb-6"
          : "flex items-center justify-center gap-4 p-8 pb-16"
      }
    >
      {status === "incoming" && (
        <IncomingControls onDecline={onDecline} onAccept={onAccept} />
      )}
      {status === "outgoing" && <OutgoingControls onCancel={onCancel} />}
      {status === "active" && (
        <ActiveControls
          isVideo={isVideo}
          localMuted={localMuted}
          cameraOff={cameraOff}
          onToggleMute={onToggleMute}
          onToggleCamera={onToggleCamera}
          onHangup={onHangup}
        />
      )}
      {status === "ended" && <EndedControl onClose={onClose} />}
    </div>
  );
}
