import {
  create,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";

import { API_BASE_URL } from "@/lib/env";
import { useAuthStore } from "@/store/auth-store";

type RetriableConfig = InternalAxiosRequestConfig & { isRetry?: boolean };

type AuthStore = ReturnType<typeof useAuthStore.getState>;

type PendingRequest = {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
};

let isRefreshing = false;
let pendingRequests: PendingRequest[] = [];

function processQueue(token: string | null, error?: unknown) {
  pendingRequests.forEach((request) => {
    if (token && !error) {
      request.resolve(token);
    } else {
      request.reject(error);
    }
  });
  pendingRequests = [];
}

export const api = create({
  baseURL: API_BASE_URL || undefined,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
  timeout: 20_000,
});

api.interceptors.request.use((config) => {
  if (!API_BASE_URL) {
    return Promise.reject(
      new Error(
        "NEXT_PUBLIC_API_URL is not set. Add it to client/.env.local (see .env.example)."
      )
    );
  }

  const token = useAuthStore.getState().token;

  if (token && !config.url?.includes("/auth/refresh")) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

const REFRESH_PATH = "/auth/refresh";

function isRefreshRequest(config: RetriableConfig | undefined): boolean {
  return config?.url?.includes(REFRESH_PATH) ?? false;
}

let refreshPromise: Promise<string> | null = null;

export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = api
      .get<{ data: { accessToken: string } }>(REFRESH_PATH)
      .then((response) => {
        const token = response.data.data.accessToken;
        useAuthStore.getState().setToken(token);
        return token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function queueRetry(config: RetriableConfig): Promise<unknown> {
  return new Promise((resolve, reject) => {
    pendingRequests.push({
      resolve: (token) => {
        config.headers.Authorization = `Bearer ${token}`;
        resolve(api(config));
      },
      reject,
    });
  });
}

async function refreshSession(
  config: RetriableConfig,
  authStore: AuthStore
): Promise<unknown> {
  try {
    const newAccessToken = await refreshAccessToken();

    processQueue(newAccessToken);

    config.headers.Authorization = `Bearer ${newAccessToken}`;
    return api(config);
  } catch (refreshError) {
    // Only an explicit auth rejection ends the session. A timeout or a
    // 5xx from the refresh endpoint is transient and must not log the
    // user out or destroy unsaved work.
    const refreshStatus = (refreshError as AxiosError | undefined)?.response
      ?.status;
    if (refreshStatus === 401 || refreshStatus === 403) {
      authStore.clearSession();
    }
    processQueue(null, refreshError);
    return Promise.reject(refreshError);
  } finally {
    isRefreshing = false;
  }
}

async function retryAfterRefresh(
  error: AxiosError,
  config: RetriableConfig,
  authStore: AuthStore
): Promise<unknown> {
  if (isRefreshRequest(config)) {
    authStore.clearSession();
    return Promise.reject(error);
  }

  config.isRetry = true;

  if (isRefreshing) {
    return queueRetry(config);
  }

  isRefreshing = true;
  return refreshSession(config, authStore);
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;
    const authStore = useAuthStore.getState();

    if (
      error.response?.status === 401 &&
      authStore.token &&
      config &&
      !config.isRetry
    ) {
      return retryAfterRefresh(error, config, authStore);
    }

    return Promise.reject(error);
  }
);

export async function putPresignedObject(
  uploadUrl: string,
  blob: Blob,
  contentType: string
): Promise<void> {
  const response = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: blob,
  });
  if (!response.ok) {
    throw new Error(`Upload failed (${response.status})`);
  }
}
