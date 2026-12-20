import { ImageResponse } from "next/og";

import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME} — private, real-time messaging`;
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
      <div
        style={{
          alignItems: "center",
          backgroundColor: "#0077B3",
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
            borderBottom: "10px solid #FFFFFF",
            borderLeft: "10px solid #FFFFFF",
            borderBottomLeftRadius: 14,
            height: 62,
            width: 60,
          }}
        />
        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 999,
            height: 14,
            position: "absolute",
            right: 26,
            top: 28,
            width: 14,
          }}
        />
      </div>
      <div
        style={{
          fontSize: 78,
          fontWeight: 600,
          letterSpacing: -2,
          marginTop: 44,
        }}
      >
        {SITE_NAME}
      </div>
      <div
        style={{
          color: "#666666",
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
