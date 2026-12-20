import { File } from "expo-file-system";
import type { ImagePickerAsset } from "expo-image-picker";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

function inferImageContentType(asset: ImagePickerAsset) {
  const name = (asset.fileName ?? asset.uri).toLowerCase();
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".webp")) return "image/webp";
  if (name.endsWith(".heic") || name.endsWith(".heif")) return "image/heic";
  return "image/jpeg";
}

export function getImageContentType(asset: ImagePickerAsset) {
  const mimeType = asset.mimeType?.toLowerCase();
  if (mimeType === "image/jpg") return "image/jpeg";
  if (mimeType && IMAGE_TYPES.includes(mimeType)) return mimeType;
  return inferImageContentType(asset);
}

export function getAttachmentContentType(asset: ImagePickerAsset) {
  if (asset.mimeType) return asset.mimeType;
  return inferImageContentType(asset);
}

export function getGroupPhotoContentType(asset: ImagePickerAsset) {
  const mimeType = asset.mimeType?.toLowerCase();
  if (mimeType === "image/heic" || mimeType === "image/heif") return null;
  if (mimeType && IMAGE_TYPES.includes(mimeType)) return mimeType;

  const inferred = inferImageContentType(asset);
  return inferred === "image/heic" ? null : inferred;
}

export function getAssetFileSize(asset: ImagePickerAsset) {
  if (asset.fileSize && asset.fileSize > 0) return asset.fileSize;

  try {
    return new File(asset.uri).size;
  } catch {
    return 0;
  }
}
