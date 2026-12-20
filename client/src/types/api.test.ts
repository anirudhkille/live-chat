import { describe, expect, it } from "vitest";

import { getApiErrorMessage, normalizeUser } from "./api";

describe("normalizeUser", () => {
  it("normalizes API users and legacy identifiers", () => {
    expect(
      normalizeUser({
        _id: "legacy-1",
        name: "Ada",
        email: "ada@example.com",
        avatar: "https://cdn.example.com/ada.png",
      })
    ).toEqual({
      id: "legacy-1",
      name: "Ada",
      email: "ada@example.com",
      avatar: "https://cdn.example.com/ada.png",
    });
  });

  it("falls back to empty or null fields", () => {
    expect(normalizeUser({ id: "user-1" })).toEqual({
      id: "user-1",
      name: null,
      email: "",
      avatar: null,
    });
  });

  it("rejects values without a string identifier", () => {
    expect(normalizeUser(null)).toBeNull();
    expect(normalizeUser({ name: "Ada" })).toBeNull();
    expect(normalizeUser({ id: 123 })).toBeNull();
  });
});

describe("getApiErrorMessage", () => {
  it("returns a nested API response message", () => {
    const error = { response: { data: { message: "Invalid credentials" } } };
    expect(getApiErrorMessage(error)).toBe("Invalid credentials");
  });

  it("uses the fallback for unknown errors or non-string messages", () => {
    expect(getApiErrorMessage(null)).toBe("Something went wrong");
    expect(getApiErrorMessage(new Error("network"))).toBe(
      "Something went wrong"
    );
    expect(getApiErrorMessage({ response: { data: { message: 404 } } })).toBe(
      "Something went wrong"
    );
    expect(getApiErrorMessage({}, "Try again")).toBe("Try again");
  });
});
