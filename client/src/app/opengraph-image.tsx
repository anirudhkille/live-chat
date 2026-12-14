import { ImageResponse } from "next/og";

import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME} — real-time messaging`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        alignItems: "center",
        backgroundColor: "#0b0b0b",
        color: "#ffffff",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        justifyContent: "center",
        padding: 80,
        width: "100%",
      }}
    >
      <div
        style={{
          alignItems: "center",
          backgroundColor: "#ffffff",
          borderRadius: 56,
          display: "flex",
          gap: 24,
          height: 200,
          justifyContent: "center",
          position: "relative",
          width: 200,
        }}
      >
        <div
          style={{
            backgroundColor: "#0b0b0b",
            borderRadius: 999,
            height: 28,
            width: 28,
          }}
        />
        <div
          style={{
            backgroundColor: "#0b0b0b",
            borderRadius: 999,
            height: 28,
            width: 28,
          }}
        />
        <div
          style={{
            backgroundColor: "#0b0b0b",
            borderRadius: 999,
            height: 28,
            width: 28,
          }}
        />
      </div>
      <div
        style={{
          fontSize: 84,
          fontWeight: 700,
          letterSpacing: -2,
          marginTop: 48,
        }}
      >
        {SITE_NAME}
      </div>
      <div
        style={{
          color: "#a1a1aa",
          fontSize: 32,
          marginTop: 20,
          maxWidth: 900,
          textAlign: "center",
        }}
      >
        {SITE_DESCRIPTION}
      </div>
    </div>,
    size
  );
}
