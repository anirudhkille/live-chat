import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";

import { useSendMessage } from "./useSendMessage";
import { uploadVoiceMessage } from "@/features/attachments/api/attachment-api";

const MAX_RECORDING_SECONDS = 5 * 60;

function pickSupportedMimeType(): string {
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/mp4",
    "audio/aac",
    "audio/mpeg",
    "audio/wav",
  ];
  if (typeof MediaRecorder === "undefined") return "";
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  // Default to the empty mime type; the browser picks a default.
  return "";
}

function resolveBlobMime(type: string, chunks: Blob[]): string {
  return type || chunks[0]?.type || "audio/webm";
}

function recordingErrorMessage(err: unknown): string {
  const error = err as Error | undefined;
  if (error?.name === "NotAllowedError") {
    return "Microphone access was denied. Allow mic access and try again.";
  }
  return error?.message || "Couldn't access the microphone.";
}

type RecordingRefs = {
  recorderRef: RefObject<MediaRecorder | null>;
  streamRef: RefObject<MediaStream | null>;
  chunksRef: RefObject<Blob[]>;
  timerRef: RefObject<ReturnType<typeof setInterval> | null>;
};

type RecordingSessionOptions = {
  isCancelled: () => boolean;
  refs: RecordingRefs;
  onMimeType: (type: string) => void;
  onPreview: (url: string) => void;
  onRecordingChange: (recording: boolean) => void;
  onElapsed: (seconds: number) => void;
  onError: (message: string | null) => void;
  stopRecorder: () => void;
};

async function startRecordingSession({
  isCancelled,
  refs,
  onMimeType,
  onPreview,
  onRecordingChange,
  onElapsed,
  onError,
  stopRecorder,
}: RecordingSessionOptions) {
  onError(null);
  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("Audio recording isn't supported in this browser");
    }
    const type = pickSupportedMimeType();
    onMimeType(type);

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    });
    if (isCancelled()) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    refs.streamRef.current = stream;
    const recorder = new MediaRecorder(
      stream,
      type ? { mimeType: type } : undefined
    );
    refs.recorderRef.current = recorder;
    refs.chunksRef.current = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) refs.chunksRef.current.push(event.data);
    };

    recorder.onstop = () => {
      if (isCancelled()) return;
      const blob = new Blob(refs.chunksRef.current, {
        type: resolveBlobMime(type, refs.chunksRef.current),
      });
      onPreview(URL.createObjectURL(blob));
      onRecordingChange(false);
    };

    recorder.onerror = () => {
      if (isCancelled()) return;
      onError("Recording failed. Please try again.");
      onRecordingChange(false);
    };

    recorder.start();
    onRecordingChange(true);

    const startedAt = Date.now();
    refs.timerRef.current = setInterval(() => {
      const seconds = Math.floor((Date.now() - startedAt) / 1000);
      onElapsed(seconds);
      if (seconds >= MAX_RECORDING_SECONDS) {
        stopRecorder();
      }
    }, 250);
  } catch (err) {
    if (isCancelled()) return;
    onError(recordingErrorMessage(err));
    onRecordingChange(false);
  }
}

type UseAudioRecordingResult = {
  supported: boolean;
  isRecording: boolean;
  isPreview: boolean;
  elapsed: number;
  previewUrl: string | null;
  mimeType: string;
  error: string | null;
  audioRef: RefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  currentTime: number;
  setIsPlaying: (value: boolean) => void;
  handlePlayPause: () => void;
  seek: (value: number) => void;
  stopRecorder: () => void;
  discard: () => void;
  resetAudio: () => void;
  handleTimeUpdate: (value: number) => void;
};

function useAudioRecording(): UseAudioRecordingResult {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [mimeType, setMimeType] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const supported = useMemo(
    () => typeof MediaRecorder !== "undefined" && !!pickSupportedMimeType(),
    []
  );

  const stopRecorder = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const handleTimeUpdate = useCallback((value: number) => {
    setCurrentTime(value);
  }, []);

  const resetAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.src = "";
  }, []);

  const handlePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
    }
  }, []);

  const seek = useCallback((value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  }, []);

  // Start recording on mount.
  useEffect(() => {
    let cancelled = false;

    void startRecordingSession({
      isCancelled: () => cancelled,
      refs: { recorderRef, streamRef, chunksRef, timerRef },
      onMimeType: setMimeType,
      onPreview: (url) => {
        setPreviewUrl(url);
        setCurrentTime(0);
        setIsPreview(true);
      },
      onRecordingChange: setIsRecording,
      onElapsed: setElapsed,
      onError: setError,
      stopRecorder,
    });

    return () => {
      cancelled = true;
      stopRecorder();
    };
  }, [stopRecorder]);

  const discard = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    stopRecorder();
  }, [previewUrl, stopRecorder]);

  return {
    supported,
    isRecording,
    isPreview,
    elapsed,
    previewUrl,
    mimeType,
    error,
    audioRef,
    isPlaying,
    currentTime,
    setIsPlaying,
    handlePlayPause,
    seek,
    stopRecorder,
    discard,
    resetAudio,
    handleTimeUpdate,
  };
}

type UseVoiceRecorderOptions = {
  conversationId: string;
  replyToId?: string;
  onClose: () => void;
};

export function useVoiceRecorder({
  conversationId,
  replyToId,
  onClose,
}: UseVoiceRecorderOptions) {
  const recording = useAudioRecording();
  const sendMessage = useSendMessage();
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const handleSend = async () => {
    if (!recording.previewUrl || isSending) return;
    const blob = await fetch(recording.previewUrl).then((r) => r.blob());
    const contentType = blob.type || recording.mimeType || "audio/webm";
    setIsSending(true);
    setSendError(null);
    try {
      const attachment = await uploadVoiceMessage(
        blob,
        contentType,
        recording.elapsed || 0
      );
      await sendMessage.mutateAsync({
        conversationId,
        content: "",
        attachmentIds: [attachment.id],
        ...(replyToId ? { replyToId } : {}),
      });
      recording.resetAudio();
      recording.discard();
      onClose();
    } catch (err) {
      setSendError(
        (err as Error)?.message || "Failed to send voice message. Try again."
      );
      setIsSending(false);
    }
  };

  const discard = () => {
    recording.resetAudio();
    recording.discard();
    onClose();
  };

  return {
    supported: recording.supported,
    isRecording: recording.isRecording,
    isPreview: recording.isPreview,
    elapsed: recording.elapsed,
    previewUrl: recording.previewUrl,
    isPlaying: recording.isPlaying,
    currentTime: recording.currentTime,
    error: sendError ?? recording.error,
    isSending,
    audioRef: recording.audioRef,
    setIsPlaying: recording.setIsPlaying,
    seek: recording.seek,
    handleTimeUpdate: recording.handleTimeUpdate,
    stopRecorder: recording.stopRecorder,
    discard,
    handleSend,
    handlePlayPause: recording.handlePlayPause,
  };
}
