import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { config } from "@/lib/site";

const size = { width: 180, height: 180 };
export const dynamic = "force-static";

export async function GET() {
  const { ink, accent } = config.theme.colors;
  const font = await readFile(path.join(process.cwd(), "node_modules/@fontsource/bodoni-moda/files/bodoni-moda-latin-500-normal.woff"));
  const initial = config.brand.name.trim().charAt(0).toUpperCase() || "R";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: ink, color: accent, fontFamily: "Bodoni", fontSize: 120 }}>
        {initial}
      </div>
    ),
    { ...size, fonts: [{ name: "Bodoni", data: font, weight: 500, style: "normal" }] },
  );
}
