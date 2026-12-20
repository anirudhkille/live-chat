import { beforeEach, describe, expect, it, vi } from "vitest";

import { api, putPresignedObject } from "@/lib/api";
import type { ApiResponse, User, UserSummary } from "@/types/api";
import {
  getUserPreferences,
  searchUser,
  updateUserPreferences,
  uploadAvatar,
  uploadWallpaper,
} from "./user-api";

vi.mock("@/lib/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
  putPresignedObject: vi.fn(),
}));

const getMock = vi.mocked(api.get);
const postMock = vi.mocked(api.post);
const patchMock = vi.mocked(api.patch);
const putMock = vi.mocked(putPresignedObject);

const uploadUrlPayload = {
  uploadUrl: "https://upload.example.com/key",
  key: "avatars/user-1",
};

const user: User = {
  id: "user-1",
  name: "Ada",
  email: "ada@example.com",
  avatar: null,
};

const userResponse: ApiResponse<User> = {
  success: true,
  message: "Updated",
  data: user,
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("searchUser", () => {
  it("passes encoded search params and returns the response payload", async () => {
    const payload: ApiResponse<UserSummary[]> = {
      success: true,
      message: "Users fetched",
      data: [{ id: "user-2", name: "Grace", avatar: null }],
    };
    getMock.mockResolvedValueOnce({ data: payload } as never);

    const result = await searchUser("ada & grace", 2, 20);

    expect(getMock).toHaveBeenCalledWith("/user/search", {
      params: { search: "ada & grace", page: 2, limit: 20 },
    });
    expect(result).toEqual(payload);
  });

  it("uses default pagination values", async () => {
    getMock.mockResolvedValueOnce({
      data: { success: true, message: "", data: [] },
    } as never);

    await searchUser("ada");

    expect(getMock).toHaveBeenCalledWith("/user/search", {
      params: { search: "ada", page: 1, limit: 10 },
    });
  });
});

describe("image uploads", () => {
  it("uploads an avatar through the presigned URL flow", async () => {
    const blob = new Blob(["avatar"], { type: "image/png" });
    postMock
      .mockResolvedValueOnce({ data: { data: uploadUrlPayload } } as never)
      .mockResolvedValueOnce({ data: userResponse } as never);

    const result = await uploadAvatar(blob, "image/png");

    expect(postMock).toHaveBeenNthCalledWith(1, "/user/me/avatar-url", {
      contentType: "image/png",
    });
    expect(putMock).toHaveBeenCalledWith(
      uploadUrlPayload.uploadUrl,
      blob,
      "image/png"
    );
    expect(postMock).toHaveBeenNthCalledWith(2, "/user/me/avatar", {
      key: uploadUrlPayload.key,
    });
    expect(result).toEqual(userResponse);
  });

  it("uploads a wallpaper through the presigned URL flow", async () => {
    const blob = new Blob(["wallpaper"], { type: "image/webp" });
    postMock
      .mockResolvedValueOnce({ data: { data: uploadUrlPayload } } as never)
      .mockResolvedValueOnce({ data: userResponse } as never);

    await uploadWallpaper(blob, "image/webp");

    expect(postMock).toHaveBeenNthCalledWith(1, "/user/me/wallpaper-url", {
      contentType: "image/webp",
    });
    expect(putMock).toHaveBeenCalledWith(
      uploadUrlPayload.uploadUrl,
      blob,
      "image/webp"
    );
    expect(postMock).toHaveBeenNthCalledWith(2, "/user/me/wallpaper", {
      key: uploadUrlPayload.key,
    });
  });
});

describe("preferences", () => {
  it("loads and updates user preferences", async () => {
    const preferences = {
      showOnline: true,
      readReceipts: true,
      profileVisible: true,
      phoneVisible: false,
      typingIndicators: true,
      pushNotifications: true,
      chatWallpaperUrl: null,
      chatWallpaperColor: "#FFFFFF",
    };
    const payload: ApiResponse<typeof preferences> = {
      success: true,
      message: "Preferences fetched",
      data: preferences,
    };
    getMock.mockResolvedValueOnce({ data: payload } as never);
    patchMock.mockResolvedValueOnce({ data: payload } as never);

    await expect(getUserPreferences()).resolves.toEqual(payload);
    expect(getMock).toHaveBeenCalledWith("/user/me/preferences");

    const update = { chatWallpaperColor: "#FFFFFF" };
    await expect(updateUserPreferences(update)).resolves.toEqual(payload);
    expect(patchMock).toHaveBeenCalledWith("/user/me/preferences", update);
  });
});
