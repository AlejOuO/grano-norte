import { notFound } from "next/navigation";
import StillsStudio from "@/components/stills/StillsStudio";

/**
 * Estudio de fotos, solo en desarrollo: renderiza con el mismo código 3D las
 * imágenes fijas de public/stills (fallback del hero y fotos de producto).
 * Uso: bun run dev y luego scripts/render-stills.mjs. En producción no existe.
 */
export default function StillsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <StillsStudio />;
}
