import { AppError } from "../../utils/AppError.js";
import * as userRepository from "./user.repository.js";
import {
  generatePresignedUploadUrl,
  getObjectMetadata,
} from "../storage/storage.service.js";
import { env } from "../../config/env.config.js";

export const findUserByEmailOrThrow = async (email) => {
  const user = await userRepository.findEmail(email);
  if (!user) {
    throw new AppError(404, "User not found");
  }
  return user;
};

export const findUserByIdOrThrow = async (id) => {
  const user = await userRepository.findById(id);
  if (!user) {
    throw new AppError(404, "User not found");
  }
  return user;
};

export const searchUser = (search, page, limit, id) => {
  const query = search?.trim();
  if (!query) {
    throw new AppError(400, "Search query is required");
  }
  if (query.length < 3) {
    throw new AppError(400, "Search query must be at least 3 characters");
  }
  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  return userRepository.searchUser(query, safePage, safeLimit, id);
};

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

const assertUploadSize = async (key) => {
  let metadata;
  try {
    metadata = await getObjectMetadata(key);
  } catch {
    throw new AppError(404, "Uploaded file not found");
  }
  if ((metadata.ContentLength ?? 0) > MAX_SIZE) {
    throw new AppError(400, "File too large");
  }
};

const buildUploadUrl = async (userId, contentType, prefix) => {
  if (!ALLOWED_TYPES.includes(contentType)) {
    throw new AppError(400, "Unsupported file type");
  }

  const key = `${prefix}${userId}`;
  const uploadUrl = await generatePresignedUploadUrl(key, contentType);

  return { uploadUrl, key };
};

const confirmUpload = async (userId, key, prefix, update) => {
  if (key !== `${prefix}${userId}`) {
    throw new AppError(403, "Invalid upload key");
  }
  await assertUploadSize(key);
  return update(userId, `${env.R2_PUBLIC_URL}/${key}`);
};

export const getAvatarUploadUrl = (userId, contentType) =>
  buildUploadUrl(userId, contentType, "avatars/");

export const confirmAvatarUpload = (userId, key) =>
  confirmUpload(userId, key, "avatars/", userRepository.updateAvatar);

export const getWallpaperUploadUrl = (userId, contentType) =>
  buildUploadUrl(userId, contentType, "wallpapers/");

export const confirmWallpaperUpload = (userId, key) =>
  confirmUpload(userId, key, "wallpapers/", userRepository.updateWallpaper);

export const getUserPreferences = async (userId) => {
  const preferences = await userRepository.findPreferencesById(userId);
  if (!preferences) {
    throw new AppError(404, "User not found");
  }
  return preferences;
};

export const updateUserPreferences = (userId, data) => {
  return userRepository.updatePreferences(userId, data);
};

export const setUserPresence = (userId, isOnline) => {
  return userRepository.updatePresence(
    userId,
    isOnline,
    isOnline ? null : new Date(),
  );
};
