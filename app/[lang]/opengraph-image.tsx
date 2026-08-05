import { ImageResponse } from "next/og";

export const alt =
  "Ignacio Mansilla Derqui — Senior Software Engineer and Consultant";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export const OpenGraphImage = () => {
  return new ImageResponse(
    <div
      style={{
        alignItems: "flex-start",
        background: "#162633",
        color: "#f3f7f8",
        display: "flex",
        flexDirection: "column",
        fontFamily: "Arial, sans-serif",
        height: "100%",
        justifyContent: "space-between",
        padding: "72px 84px",
        position: "relative",
        width: "100%",
      }}
    >
      <div
        style={{
          backgroundImage:
            "linear-gradient(#2a4654 1px, transparent 1px), linear-gradient(90deg, #2a4654 1px, transparent 1px)",
          backgroundSize: "42px 42px",
          display: "flex",
          inset: 0,
          opacity: 0.28,
          position: "absolute",
        }}
      />
      <div
        style={{
          color: "#04a9c4",
          display: "flex",
          fontFamily: "monospace",
          fontSize: 24,
          letterSpacing: "0.18em",
          position: "relative",
        }}
      >
        SENIOR SOFTWARE ENGINEER · CONSULTANT
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 86,
          fontWeight: 700,
          letterSpacing: "-0.04em",
          lineHeight: 0.95,
          position: "relative",
        }}
      >
        <span style={{ color: "#d76a5d" }}>IGNACIO</span>
        <span style={{ color: "#df3687" }}>MANSILLA</span>
        <span style={{ color: "#04a9c4" }}>DERQUI</span>
      </div>
      <div
        style={{
          color: "#bdcbd1",
          display: "flex",
          fontFamily: "monospace",
          fontSize: 22,
          position: "relative",
        }}
      >
        REACT · NEXT.JS · REACT NATIVE · PRODUCT DELIVERY
      </div>
    </div>,
    size,
  );
};

export default OpenGraphImage;
