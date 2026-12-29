import { AppError } from "../../utils/AppError.js";
import * as userKeyRepository from "./user-key.repository.js";
import * as userRepository from "../user/user.repository.js";

const isRecoveryBlob = (blob) =>
  Boolean(blob && typeof blob === "object" && blob.salt);

export const getOwnKey = async (userId) => {
  const entry = await userKeyRepository.findById(userId);
  if (!entry) {
    return { hasKey: false, publicKey: null, recoveryBlob: null };
  }
  return {
    hasKey: true,
    publicKey: entry.publicKey,
    recoveryBlob: isRecoveryBlob(entry.recoveryBlob)
      ? entry.recoveryBlob
      : null,
  };
};

const X25519_PUBLIC_KEY_PATTERN = /^[A-Za-z0-9+/]{43}=$/;

export const isValidX25519PublicKey = (publicKey) =>
  typeof publicKey === "string" &&
  X25519_PUBLIC_KEY_PATTERN.test(publicKey) &&
  Buffer.from(publicKey, "base64").length === 32;

export const resolveRecoveryBlobToStore = (
  existing,
  publicKey,
  recoveryBlob,
) => {
  const omitted = recoveryBlob === null || recoveryBlob === undefined;
  if (omitted && existing && existing.publicKey === publicKey) {
    return existing.recoveryBlob;
  }
  return recoveryBlob ?? {};
};

export const saveKey = async (userId, publicKey, recoveryBlob) => {
  if (!publicKey) {
    throw new AppError(400, "publicKey is required");
  }
  if (!isValidX25519PublicKey(publicKey)) {
    throw new AppError(400, "publicKey must be a base64 X25519 public key");
  }
  if (
    recoveryBlob !== null &&
    recoveryBlob !== undefined &&
    !isRecoveryBlob(recoveryBlob)
  ) {
    throw new AppError(400, "recoveryBlob must be a valid object");
  }

  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError(404, "User not found");
  }

  const existing = await userKeyRepository.findById(userId);
  const nextBlob = resolveRecoveryBlobToStore(
    existing,
    publicKey,
    recoveryBlob,
  );

  await userKeyRepository.upsert(userId, publicKey, nextBlob);
  return { hasKey: true, publicKey };
};

export const getPeerPublicKey = async (peerId) => {
  const entry = await userKeyRepository.findPublicKey(peerId);
  if (!entry) {
    throw new AppError(404, "Peer has no encryption key yet");
  }
  return { publicKey: entry.publicKey };
};
