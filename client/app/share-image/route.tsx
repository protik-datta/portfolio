import { ImageResponse } from "next/og";
import { getPortfolio } from "@/lib/portfolio";

const size = { width: 1200, height: 630 };
export const dynamic = "force-dynamic";

export async function GET() {
  const {
    content: { site, theme },
  } = await getPortfolio();
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: `hsl(${theme.dark.background})`,
        color: `hsl(${theme.dark.foreground})`,
        position: "relative",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 28,
          fontWeight: 700,
          color: `hsl(${theme.dark.primary})`,
          letterSpacing: 4,
          marginBottom: 24,
        }}
      >
        {`{ ${site.monogram} }`}
      </div>
      <div
        style={{
          fontSize: 74,
          fontWeight: 800,
          letterSpacing: -1,
          color: `hsl(${theme.dark.foreground})`,
        }}
      >
        {site.name}
      </div>
      <div
        style={{
          width: 120,
          height: 6,
          borderRadius: 9999,
          marginTop: 22,
          marginBottom: 22,
          background: `linear-gradient(90deg, hsl(${theme.dark.primary}), hsl(${theme.dark.accent}))`,
        }}
      />
      <div
        style={{
          fontSize: 32,
          color: `hsl(${theme.dark["muted-foreground"]})`,
        }}
      >
        {site.jobTitle}
      </div>
    </div>,
    size,
  );
}
