import type { CallEndReason } from "../call-store-types";

export const mapServerReason = (reason: string | undefined): CallEndReason => {
  switch (reason) {
    case "cancelled":
      return "cancelled";
    case "declined":
      return "rejected";
    case "timedOut":
      return "timedOut";
    default:
      return "ended";
  }
};

export const mapUnavailableReason = (
  reason: string | undefined
): CallEndReason => {
  switch (reason) {
    case "busy":
      return "busy";
    case "offline":
      return "offline";
    case "tooMany":
      return "tooMany";
    default:
      return "unavailable";
  }
};
