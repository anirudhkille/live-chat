import { dbGetSecure, dbSetSecure } from "./storage";

// Trust-on-first-use pins: the first public key seen for a peer is remembered
// per viewer. The server may later report a different key, which must be
// explicitly accepted by the user before it is trusted.

export type PeerKeyStatus = "trusted" | "changed";

type PeerPin = { publicKey: string };

const listeners = new Set<() => void>();

function pinStorageKey(viewerId: string, peerId: string): string {
  return `peer-pin:${viewerId}:${peerId}`;
}

export function onPeerPinsChanged(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function checkPeerKey(
  viewerId: string,
  peerId: string,
  publicKey: string
): Promise<PeerKeyStatus> {
  const storageKey = pinStorageKey(viewerId, peerId);
  const pin = await dbGetSecure<PeerPin>(storageKey);
  if (!pin) {
    await dbSetSecure(storageKey, { publicKey });
    return "trusted";
  }
  return pin.publicKey === publicKey ? "trusted" : "changed";
}

export async function acceptPeerKey(
  viewerId: string,
  peerId: string,
  publicKey: string
): Promise<void> {
  await dbSetSecure(pinStorageKey(viewerId, peerId), { publicKey });
  listeners.forEach((listener) => listener());
}
