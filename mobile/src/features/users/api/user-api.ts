import { api } from "@/lib/api";
import { uploadFileToPresignedUrl } from "@/lib/upload";
import type {
  ApiResponse,
  User,
  UserPreferences,
  UserSummary,
} from "@/types/api";

export type AvatarUploadInput = {
  uri: string;
  contentType: string;
};

async function uploadUserImage(
  urlEndpoint: string,
  confirmEndpoint: string,
  { uri, contentType }: AvatarUploadInput,
): Promise<User> {
  const { data: urlResponse } = await api.post<
    ApiResponse<{ uploadUrl: string; key: string }>
  >(urlEndpoint, { contentType });
  const { uploadUrl, key } = urlResponse.data;

  await uploadFileToPresignedUrl(uri, uploadUrl, contentType);

  const { data } = await api.post<ApiResponse<User>>(confirmEndpoint, { key });
  return data.data;
}

export const userApi = {
  search: async (query: string) => {
    const { data } = await api.get<ApiResponse<UserSummary[]>>(`/user/search`, {
      params: { search: query, limit: 30 },
    });
    return data.data;
  },
  getPreferences: async () => {
    const { data } =
      await api.get<ApiResponse<UserPreferences>>(`/user/me/preferences`);
    return data.data;
  },
  updatePreferences: async (body: Partial<UserPreferences>) => {
    const { data } = await api.patch<ApiResponse<UserPreferences>>(
      `/user/me/preferences`,
      body,
    );
    return data.data;
  },
  uploadAvatar: (input: AvatarUploadInput) =>
    uploadUserImage("/user/me/avatar-url", "/user/me/avatar", input),
  uploadWallpaper: (input: AvatarUploadInput) =>
    uploadUserImage("/user/me/wallpaper-url", "/user/me/wallpaper", input),
};
