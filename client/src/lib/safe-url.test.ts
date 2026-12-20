import { afterEach, describe, expect, it, vi } from "vitest";

import { safeImageUrl } from "./safe-url";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("safeImageUrl", () => {
  it("accepts http, https, and blob URLs", () => {
    expect(safeImageUrl("https://cdn.example.com/a.png")).toBe(
      "https://cdn.example.com/a.png"
    );
    expect(safeImageUrl(" http://cdn.example.com/a.png ")).toBe(
      "http://cdn.example.com/a.png"
    );
    expect(safeImageUrl("blob:https://example.com/123")).toBe(
      "blob:https://example.com/123"
    );
  });

  it("rejects unsafe protocols and invalid values", () => {
    expect(safeImageUrl("javascript:alert(1)")).toBeNull();
    expect(safeImageUrl("data:image/png;base64,abc")).toBeNull();
    expect(safeImageUrl("file:///etc/passwd")).toBeNull();
    expect(safeImageUrl("https://")).toBeNull();
    expect(safeImageUrl("")).toBeNull();
    expect(safeImageUrl("   ")).toBeNull();
    expect(safeImageUrl(null)).toBeNull();
    expect(safeImageUrl(undefined)).toBeNull();
  });

  it("resolves relative URLs against the browser location", () => {
    vi.stubGlobal("window", {
      location: { href: "https://live-chat.example.com/chats" },
    });
    expect(safeImageUrl("/images/a.png")).toBe("/images/a.png");
  });
});
