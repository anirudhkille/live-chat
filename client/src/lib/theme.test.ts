import { afterEach, describe, expect, it, vi } from "vitest";

import {
  THEME_STORAGE_KEY,
  applyTheme,
  getStoredTheme,
  resolveDark,
  setTheme,
  subscribeTheme,
} from "./theme";

const createStorage = (initial?: string) => {
  let value = initial ?? null;
  return {
    getItem: vi.fn(() => value),
    setItem: vi.fn((_key: string, next: string) => {
      value = next;
    }),
  };
};

const createDocument = () => {
  const classes = new Set<string>();
  return {
    documentElement: {
      classList: {
        toggle: vi.fn((name: string, force: boolean) => {
          if (force) classes.add(name);
          else classes.delete(name);
        }),
        contains: (name: string) => classes.has(name),
      },
    },
  };
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("theme helpers", () => {
  it("falls back to system when window or a stored preference is unavailable", () => {
    expect(getStoredTheme()).toBe("system");

    vi.stubGlobal("window", { localStorage: createStorage("blue") });
    expect(getStoredTheme()).toBe("system");

    vi.stubGlobal("window", { localStorage: createStorage("dark") });
    expect(getStoredTheme()).toBe("dark");
  });

  it("resolves explicit and system preferences", () => {
    vi.stubGlobal("window", {
      matchMedia: vi.fn(() => ({ matches: true })),
    });
    expect(resolveDark("dark")).toBe(true);
    expect(resolveDark("light")).toBe(false);
    expect(resolveDark("system")).toBe(true);
  });

  it("applies the dark class to the document root", () => {
    const document = createDocument();
    vi.stubGlobal("window", {
      matchMedia: vi.fn(() => ({ matches: false })),
    });
    vi.stubGlobal("document", document);

    applyTheme("dark");
    expect(document.documentElement.classList.toggle).toHaveBeenCalledWith(
      "dark",
      true
    );
    applyTheme("light");
    expect(document.documentElement.classList.toggle).toHaveBeenCalledWith(
      "dark",
      false
    );
  });

  it("persists and notifies listeners", () => {
    const localStorage = createStorage();
    vi.stubGlobal("window", { localStorage });
    const listener = vi.fn();
    const unsubscribe = subscribeTheme(listener);

    setTheme("dark");

    expect(localStorage.setItem).toHaveBeenCalledWith(
      THEME_STORAGE_KEY,
      "dark"
    );
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    setTheme("light");
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
