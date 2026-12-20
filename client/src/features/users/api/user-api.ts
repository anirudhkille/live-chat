import { api, putPresignedObject } from "@/lib/api";
import type {
  ApiResponse,
  User,
  UserSummary,
  UserPreferences,
} from "@/types/api";

export async function searchUser(
  search: string,
  page: number = 1,
  limit: number = 10
): Promise<ApiResponse<UserSummary[]>> {
  const response = await api.get<ApiResponse<UserSummary[]>>("/user/search", {
    params: { search, page, limit },
  });
  return response.data;
}

type ImageUploadUrl = {
  uploadUrl: string;
  key: string;
};

async function uploadUserImage(
  urlEndpoint: string,
  confirmEndpoint: string,
  blob: Blob,
  contentType: string
): Promise<ApiResponse<User>> {
  const { data: urlResponse } = await api.post<ApiResponse<ImageUploadUrl>>(
    urlEndpoint,
    { contentType }
  );
  const { uploadUrl, key } = urlResponse.data;
  await putPresignedObject(uploadUrl, blob, contentType);
  const response = await api.post<ApiResponse<User>>(confirmEndpoint, { key });
  return response.data;
}

export function uploadAvatar(
  blob: Blob,
  contentType: string
): Promise<ApiResponse<User>> {
  return uploadUserImage(
    "/user/me/avatar-url",
    "/user/me/avatar",
    blob,
    contentType
  );
}

export function uploadWallpaper(
  blob: Blob,
  contentType: string
): Promise<ApiResponse<User>> {
  return uploadUserImage(
    "/user/me/wallpaper-url",
    "/user/me/wallpaper",
    blob,
    contentType
  );
}

export async function getUserPreferences(): Promise<
  ApiResponse<UserPreferences>
> {
  const response = await api.get<ApiResponse<UserPreferences>>(
    "/user/me/preferences"
  );
  return response.data;
}

export async function updateUserPreferences(
  preferences: Partial<UserPreferences>
): Promise<ApiResponse<UserPreferences>> {
  const response = await api.patch<ApiResponse<UserPreferences>>(
    "/user/me/preferences",
    preferences
  );
  return response.data;
}
