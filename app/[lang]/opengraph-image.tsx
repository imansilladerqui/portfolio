import { ImageResponse } from "next/og";
import { getPortfolioByLocale, hasLocale } from "@/lib/i18n";

export const alt = "Ignacio Mansilla Derqui — Senior Software Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export const OpenGraphImage = async ({
  params,
}: {
  params: Promise<{ lang: string }>;
}) => {
  const { lang } = await params;
  const locale = hasLocale(lang) ? lang : "en";
  const portfolio = getPortfolioByLocale(locale);
  const footer =
    locale === "es"
      ? "REACT · NEXT.JS · REACT NATIVE · PRODUCTO"
      : "REACT · NEXT.JS · REACT NATIVE · PRODUCT";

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
        {portfolio.identity.role.toUpperCase()}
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
        {footer}
      </div>
    </div>,
    size,
  );
};

export default OpenGraphImage;
