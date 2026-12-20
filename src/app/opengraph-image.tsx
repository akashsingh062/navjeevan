import { ImageResponse } from "next/og";

export const alt =
  "Nav Jeevan Public School – NJPS Khabharabhar | Kushinagar, UP";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "space-between",
        background: "#181B1F",
        color: "#FAF8F4",
        padding: "72px 80px",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 64,
            height: 64,
            borderRadius: 14,
            background: "#B34B0E",
            color: "#FFFFFF",
            fontSize: 28,
            fontWeight: 800,
          }}
        >
          NJ
        </div>
        <span style={{ fontSize: 22, color: "#D8D2C8", fontWeight: 600 }}>
          Established 2011 · Nursery to Class VIII
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            color: "#FAF8F4",
            lineHeight: 1.08,
            letterSpacing: -1.5,
          }}
        >
          Nav Jeevan Public School
        </div>
        <div
          style={{
            fontSize: 26,
            color: "#D8D2C8",
            maxWidth: 880,
            lineHeight: 1.4,
          }}
        >
          Bilingual UP-pattern education with smart classrooms and computer
          literacy in Khabharabhar, Kaptanganj, Kushinagar.
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          borderTop: "1px solid rgba(250, 248, 244, 0.16)",
          paddingTop: 24,
          fontSize: 20,
          color: "#E58A4F",
          fontWeight: 600,
        }}
      >
        <span>Khabharabhar, Kaptanganj, Kushinagar, UP – 274301</span>
        <span style={{ color: "#B9B3A9" }}>njpskhabharabhar.vercel.app</span>
      </div>
    </div>,
    { ...size },
  );
}
