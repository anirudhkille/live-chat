import { useEffect } from "react";

import { registerCallSocketHandlers } from "../lib/call-socket-handlers";
import type { CallSocketDeps } from "../lib/call-socket-types";

export function useCallSocketEvents(deps: CallSocketDeps) {
  useEffect(() => registerCallSocketHandlers(deps), [deps]);
}
