import { useEffect } from "react";

import { useCallStore } from "../call-store";

export function useAutoAction(
  acceptCall: () => Promise<void>,
  rejectCall: () => void
) {
  useEffect(() => {
    const unsubscribe = useCallStore.subscribe((state) => {
      const action = state.autoAction;
      if (!action) return;
      if (state.status !== "incoming" || state.callId !== action.callId) {
        return;
      }
      useCallStore.getState().clearAutoAction();
      if (action.action === "accept") void acceptCall();
      else rejectCall();
    });
    return unsubscribe;
  }, [acceptCall, rejectCall]);
}
