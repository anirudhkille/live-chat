import { socket } from "@/lib/socket";
import { useCallStore } from "../call-store";

export function emitLocalMediaState() {
  const state = useCallStore.getState();
  if (!state.callId) return;
  socket.emit("call:media-state", {
    callId: state.callId,
    muted: state.localMuted,
    cameraOff: state.cameraOff,
  });
}
