import { ImageResponse } from "next/og";

export const alt = "Nocturne — sete pratos, depois de escurecer. Cais do Sodré, Lisboa.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0907",
          color: "#f3ece1",
          padding: "72px 80px",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 24,
            letterSpacing: "0.22em",
            color: "#a99c8b",
          }}
        >
          <span>CAIS DO SODRÉ · LISBOA</span>
          <span>DESDE 2019</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 100, lineHeight: 1 }}>Nocturne</div>
          <div style={{ fontSize: 38, color: "#d7a25f" }}>Sete pratos, depois de escurecer.</div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 24,
            letterSpacing: "0.12em",
            color: "#a99c8b",
          }}
        >
          <span>SETE PRATOS · QUINTA A SÁBADO</span>
          <span>18:30 &amp; 21:00</span>
        </div>
      </div>
    ),
    size,
  );
}
