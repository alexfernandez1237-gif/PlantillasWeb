/**
 * Imagen para compartir en redes (Open Graph, 1200×630). Se genera al compilar
 * con la foto del hero y el nombre del restaurante de restaurant.config.ts.
 */
import { ImageResponse } from "next/og";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { config, defaultLocale, tx } from "@/lib/site";

export const dynamic = "force-static";

const font = (pkg: string, file: string) => readFile(path.join(process.cwd(), "node_modules", "@fontsource", pkg, "files", file));

export async function GET() {
  const dir = path.join(process.cwd(), "photos");
  const file = (await readdir(dir)).find((f) => f.replace(/\.[^.]+$/, "") === config.hero.photo.src);
  const photo = file
    ? `data:image/jpeg;base64,${(await sharp(path.join(dir, file)).resize(1200, 630, { fit: "cover" }).modulate({ brightness: 0.8 }).jpeg({ quality: 78 }).toBuffer()).toString("base64")}`
    : null;
  const [display, displayItalic, body] = await Promise.all([
    font("bodoni-moda", "bodoni-moda-latin-400-normal.woff"),
    font("bodoni-moda", "bodoni-moda-latin-400-italic.woff"),
    font("jost", "jost-latin-400-normal.woff"),
  ]);
  const { ink, paper, accent } = config.theme.colors;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: ink, color: paper }}>
        {photo && <img src={photo} width={1200} height={630} style={{ position: "absolute", inset: 0, objectFit: "cover" }} alt="" />}
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "linear-gradient(90deg, rgba(0,0,0,.88) 0%, rgba(0,0,0,.55) 55%, rgba(0,0,0,.15) 100%)" }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "64px 72px", width: "100%" }}>
          <div style={{ display: "flex", fontFamily: "Jost", fontSize: 18, letterSpacing: 6, textTransform: "uppercase", color: accent }}>{config.brand.descriptor ?? ""}</div>
          <div style={{ display: "flex", fontFamily: "Bodoni", fontSize: 176, letterSpacing: 28, lineHeight: 1, marginTop: 12 }}>{config.brand.name}</div>
          <div style={{ display: "flex", fontFamily: "BodoniItalic", fontSize: 44, marginTop: 24, maxWidth: 760 }}>{tx(config.hero.title, defaultLocale)}</div>
          <div style={{ display: "flex", width: 80, height: 2, background: accent, marginTop: 32 }} />
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Bodoni", data: display, weight: 400, style: "normal" },
        { name: "BodoniItalic", data: displayItalic, weight: 400, style: "italic" },
        { name: "Jost", data: body, weight: 400, style: "normal" },
      ],
    },
  );
}
