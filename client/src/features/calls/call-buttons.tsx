"use client";

import { Phone, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { CallType } from "./call-store";

export function CallButtons({
  disabled,
  onStart,
}: {
  disabled?: boolean;
  onStart: (type: CallType) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <Button
        variant="secondary"
        aria-label="Voice call"
        disabled={disabled}
        onClick={() => onStart("voice")}
        className="h-10 min-h-10 rounded-lg px-3"
      >
        <Phone className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Call</span>
      </Button>
      <Button
        variant="secondary"
        aria-label="Video call"
        disabled={disabled}
        onClick={() => onStart("video")}
        className="h-10 min-h-10 rounded-lg px-3"
      >
        <Video className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Video</span>
      </Button>
    </div>
  );
}
