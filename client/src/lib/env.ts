const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";

export const API_BASE_URL = apiUrl;

function resolveSocketUrl() {
  if (apiUrl) {
    try {
      return new URL(apiUrl).origin;
    } catch {
      // Malformed API URL; fall back to the explicit socket URL.
    }
  }

  return process.env.NEXT_PUBLIC_SOCKET_URL ?? "";
}

// Socket.IO is mounted on the API server, so derive its origin from the API
// URL to avoid the two drifting apart in deployment configuration.
export const SOCKET_URL = resolveSocketUrl();
