"use client";

import type { RefObject } from "react";
import { Pause, Play, Send, Square, Trash2, X, Mic } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/features/attachments/api/attachment-api";
import { useVoiceRecorder } from "../hooks/useVoiceRecorder";

type VoiceRecorderProps = {
  conversationId: string;
  replyToId?: string;
  onClose: () => void;
  className?: string;
};

function UnsupportedNotice({
  className,
  onClose,
}: {
  className?: string;
  onClose: () => void;
}) {
  return (
    <div className={cn("flex w-full items-center gap-2", className)}>
      <span className="text-muted-foreground flex-1 text-xs">
        Voice messages aren&apos;t supported in this browser.
      </span>
      <Button type="button" variant="ghost" size="sm" onClick={onClose}>
        Close
      </Button>
    </div>
  );
}

function RecordingControls({
  elapsed,
  onStop,
  onDiscard,
}: {
  elapsed: number;
  onStop: () => void;
  onDiscard: () => void;
}) {
  return (
    <>
      <span
        className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-red-500"
        aria-hidden="true"
      />
      <span className="text-sm font-medium tabular-nums">
        {formatDuration(elapsed)}
      </span>
      <span className="text-muted-foreground flex-1 truncate text-xs">
        Recording…
      </span>
      <Button type="button" variant="outline" size="sm" onClick={onStop}>
        <Square className="mr-1.5 h-3.5 w-3.5 fill-current" /> Stop
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label="Cancel recording"
        onClick={onDiscard}
      >
        <X className="h-4 w-4" />
      </Button>
    </>
  );
}

type PreviewControlsProps = {
  previewUrl: string;
  elapsed: number;
  isPlaying: boolean;
  currentTime: number;
  isSending: boolean;
  audioRef: RefObject<HTMLAudioElement | null>;
  onPlayPause: () => void;
  onSeek: (value: number) => void;
  onTimeUpdate: (value: number) => void;
  onPlayingChange: (value: boolean) => void;
  onDiscard: () => void;
  onSend: () => void;
};

function PreviewControls({
  previewUrl,
  elapsed,
  isPlaying,
  currentTime,
  isSending,
  audioRef,
  onPlayPause,
  onSeek,
  onTimeUpdate,
  onPlayingChange,
  onDiscard,
  onSend,
}: PreviewControlsProps) {
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={isPlaying ? "Pause" : "Play"}
        onClick={onPlayPause}
      >
        {isPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4" />
        )}
      </Button>
      <div className="flex flex-1 items-center gap-2">
        {/* Voice notes carry no captions, so an empty <track> would be invalid. */}
        {/* oxlint-disable-next-line jsx-a11y/media-has-caption */}
        <audio
          ref={audioRef}
          src={previewUrl}
          className="hidden"
          preload="metadata"
          onPlay={() => onPlayingChange(true)}
          onPause={() => onPlayingChange(false)}
          onEnded={() => onPlayingChange(false)}
          onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
        />
        <input
          type="range"
          min={0}
          max={elapsed || 1}
          step={0.1}
          value={Math.min(currentTime, elapsed || 1)}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Seek voice message"
          className="accent-primary flex-1"
        />
        <span className="text-muted-foreground text-xs tabular-nums">
          {formatDuration(currentTime)} / {formatDuration(elapsed)}
        </span>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label="Discard recording"
        onClick={onDiscard}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        size="icon"
        aria-label="Send voice message"
        disabled={isSending}
        onClick={onSend}
      >
        {isSending ? <Spinner size="sm" /> : <Send className="h-4 w-4" />}
      </Button>
    </>
  );
}

function IdleNotice({ error }: { error: string | null }) {
  return (
    <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
      <Mic className="h-4 w-4" aria-hidden="true" />
      {error ?? "No recording available"}
    </span>
  );
}

export function VoiceRecorder({
  conversationId,
  replyToId,
  onClose,
  className,
}: VoiceRecorderProps) {
  const recorder = useVoiceRecorder({
    conversationId,
    replyToId,
    onClose,
  });

  if (!recorder.supported && !recorder.isPreview) {
    return <UnsupportedNotice className={className} onClose={onClose} />;
  }

  return (
    <div className={cn("flex w-full items-center gap-2", className)}>
      {recorder.isRecording && (
        <RecordingControls
          elapsed={recorder.elapsed}
          onStop={recorder.stopRecorder}
          onDiscard={recorder.discard}
        />
      )}

      {recorder.isPreview && recorder.previewUrl && (
        <PreviewControls
          previewUrl={recorder.previewUrl}
          elapsed={recorder.elapsed}
          isPlaying={recorder.isPlaying}
          currentTime={recorder.currentTime}
          isSending={recorder.isSending}
          audioRef={recorder.audioRef}
          onPlayPause={recorder.handlePlayPause}
          onSeek={recorder.seek}
          onTimeUpdate={recorder.handleTimeUpdate}
          onPlayingChange={recorder.setIsPlaying}
          onDiscard={recorder.discard}
          onSend={recorder.handleSend}
        />
      )}

      {recorder.error && (
        <p
          role="alert"
          className="text-destructive relative w-full flex-1 truncate text-xs"
        >
          {recorder.error}
        </p>
      )}

      {!recorder.isRecording && !recorder.isPreview && (
        <IdleNotice error={recorder.error} />
      )}
    </div>
  );
}
