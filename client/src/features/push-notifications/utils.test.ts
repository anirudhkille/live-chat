import { describe, expect, it } from "vitest";

import { subscriptionToStored, urlBase64ToUint8Array } from "./utils";

describe("urlBase64ToUint8Array", () => {
  it("decodes url-safe base64 with or without padding", () => {
    expect(Array.from(urlBase64ToUint8Array("AQID"))).toEqual([1, 2, 3]);
    expect(Array.from(urlBase64ToUint8Array("-_8"))).toEqual([251, 255]);
  });

  it("handles encoded strings requiring padding and translation", () => {
    expect(Array.from(urlBase64ToUint8Array("SGVsbG8"))).toEqual([
      72, 101, 108, 108, 111,
    ]);
  });
});

describe("subscriptionToStored", () => {
  it("extracts the endpoint and keys from a push subscription", () => {
    const subscription = {
      toJSON: () => ({
        endpoint: "https://push.example.com/abc",
        keys: { p256dh: "public-key", auth: "auth-secret" },
      }),
    } as unknown as PushSubscription;

    expect(subscriptionToStored(subscription)).toEqual({
      endpoint: "https://push.example.com/abc",
      keys: { p256dh: "public-key", auth: "auth-secret" },
    });
  });

  it("throws when the subscription is missing required fields", () => {
    const subscription = {
      toJSON: () => ({ endpoint: "https://push.example.com/abc" }),
    } as unknown as PushSubscription;

    expect(() => subscriptionToStored(subscription)).toThrow(
      "Push subscription is missing keys"
    );
  });
});
