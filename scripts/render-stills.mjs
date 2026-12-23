/**
 * Renderiza las imágenes fijas de public/stills con el mismo código 3D del sitio.
 * 1. bun run dev            (en otra terminal)
 * 2. BROWSER="ruta/a/chrome-o-edge" bun scripts/render-stills.mjs
 *    ONLY=honey   → solo las tomas cuyo nombre contiene "honey"
 */
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const BROWSER = process.env.BROWSER ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const OUT = new URL("../public/stills/", import.meta.url);

const allShots = [
  { name: "hero-desktop", url: "/stills?shot=hero", w: 1600, h: 1000, dpr: 1, out: [1600, 1000] },
  { name: "hero-mobile", url: "/stills?shot=hero", w: 430, h: 932, dpr: 2, out: [860, 1864] },
  ...["lavado-casanare", "honey-del-meta", "natural-villavicencio", "piedemonte-especial"].map((id) => ({
    name: `products/${id}`,
    url: `/stills?shot=product&id=${id}`,
    w: 640,
    h: 800,
    dpr: 2,
    out: [960, 1200],
  })),
];

const shots = process.env.ONLY ? allShots.filter((s) => s.name.includes(process.env.ONLY)) : allShots;

mkdirSync(new URL("products/", OUT), { recursive: true });
const browser = await puppeteer.launch({
  executablePath: BROWSER,
  headless: "shell",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
for (const shot of shots) {
  const page = await browser.newPage();
  await page.setViewport({ width: shot.w, height: shot.h, deviceScaleFactor: shot.dpr });
  await page.goto(BASE + shot.url, { waitUntil: "networkidle0", timeout: 120000 });
  await new Promise((r) => setTimeout(r, Number(process.env.WAIT ?? 9000)));
  const png = await page.screenshot({ type: "png" });
  const file = fileURLToPath(new URL(`${shot.name}.webp`, OUT));
  const info = await sharp(png).resize(shot.out[0], shot.out[1]).webp({ quality: 82 }).toFile(file);
  console.log(shot.name, `${Math.round(info.size / 1024)} KB`);
  await page.close();
}
await browser.close();
