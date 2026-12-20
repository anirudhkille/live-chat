import { ImageResponse } from "next/og";

import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME} — private, real-time messaging`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function BrandMark() {
  return (
    <div
      style={{
        alignItems: "center",
        backgroundColor: "#0A6FA8",
        borderRadius: 30,
        display: "flex",
        height: 132,
        justifyContent: "center",
        position: "relative",
        width: 132,
      }}
    >
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 22,
          height: 38,
          opacity: 0.55,
          position: "absolute",
          right: 22,
          top: 30,
          width: 48,
        }}
      />
      <div
        style={{
          alignItems: "center",
          backgroundColor: "#FFFFFF",
          borderRadius: 24,
          display: "flex",
          gap: 8,
          height: 56,
          justifyContent: "center",
          left: 26,
          position: "absolute",
          top: 46,
          width: 78,
        }}
      >
        <div
          style={{
            backgroundColor: "#0A6FA8",
            borderRadius: 999,
            height: 8,
            width: 8,
          }}
        />
        <div
          style={{
            backgroundColor: "#0A6FA8",
            borderRadius: 999,
            height: 8,
            width: 8,
          }}
        />
        <div
          style={{
            backgroundColor: "#0A6FA8",
            borderRadius: 999,
            height: 8,
            width: 8,
          }}
        />
      </div>
    </div>
  );
}

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        color: "#1F2328",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        justifyContent: "center",
        padding: 80,
        width: "100%",
      }}
    >
      <BrandMark />
      <div
        style={{
          fontSize: 78,
          fontWeight: 700,
          letterSpacing: -2,
          marginTop: 44,
        }}
      >
        {SITE_NAME}
      </div>
      <div
        style={{
          color: "#5B6660",
          fontSize: 30,
          marginTop: 18,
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
