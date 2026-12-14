import { useCallback } from "react";

import { leaveConversationRoom, socket } from "@/lib/socket";
import { useCallStore } from "../call-store";
import type { CallEndReason } from "../call-store-types";

export function useCallLifecycle(resetConnection: () => void) {
  const endCallFlow = useCallback(
    (reason: CallEndReason) => {
      const { conversationId } = useCallStore.getState();
      if (conversationId) leaveConversationRoom(conversationId);
      resetConnection();
      useCallStore.getState().clearAutoAction();
      useCallStore.getState().endCall(reason);
    },
    [resetConnection]
  );

  const failMedia = useCallback(() => {
    const state = useCallStore.getState();
    if (state.callId) {
      socket.emit("call:hangup", { callId: state.callId });
    }
    endCallFlow("error");
  }, [endCallFlow]);

  return { endCallFlow, failMedia };
}
