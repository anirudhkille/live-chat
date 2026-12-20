import { describe, expect, it } from "vitest";

import { completeProfileSchema } from "./complete-profile-schema";
import { loginSchema } from "./login-schema";
import { verifyEmailSchema } from "./verify-email-schema";

describe("auth schemas", () => {
  it("validates login emails", () => {
    expect(loginSchema.safeParse({ email: "ada@example.com" }).success).toBe(
      true
    );
    expect(loginSchema.safeParse({ email: "" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "not-an-email" }).success).toBe(
      false
    );
  });

  it("requires a six-digit verification code", () => {
    expect(
      verifyEmailSchema.safeParse({
        email: "ada@example.com",
        otp: "123456",
      }).success
    ).toBe(true);
    expect(
      verifyEmailSchema.safeParse({
        email: "ada@example.com",
        otp: "12345",
      }).success
    ).toBe(false);
    expect(
      verifyEmailSchema.safeParse({
        email: "ada@example.com",
        otp: "1234567",
      }).success
    ).toBe(false);
  });

  it("trims profile names and requires at least two characters", () => {
    const parsed = completeProfileSchema.safeParse({ name: "  Ada  " });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.name).toBe("Ada");

    expect(completeProfileSchema.safeParse({ name: "A" }).success).toBe(false);
    expect(completeProfileSchema.safeParse({ name: "   " }).success).toBe(
      false
    );
  });
});
