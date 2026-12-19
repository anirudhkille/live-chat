import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("SOCKET_URL", () => {
  it("uses the API origin even when a stale socket URL is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://api.example.com/api");
    vi.stubEnv("NEXT_PUBLIC_SOCKET_URL", "https://stale.example.com");
    vi.resetModules();

    const { SOCKET_URL } = await import("./env");

    expect(SOCKET_URL).toBe("https://api.example.com");
  });

  it("falls back to the socket URL when no API URL is set", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SOCKET_URL", "https://socket.example.com");
    vi.resetModules();

    const { SOCKET_URL } = await import("./env");

    expect(SOCKET_URL).toBe("https://socket.example.com");
  });
});
