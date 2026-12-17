import type { Metadata, Viewport } from "next";
import AntesPage from "@/components/antes/AntesPage";

export const metadata: Metadata = {
  title: "Grano Norte - Cafe Especial - Villavicencio - Inicio",
  description: "Grano Norte, cafe especial en Villavicencio.",
};

// Como en 2014: sin diseño para móvil, el teléfono muestra el ancho de escritorio reducido.
export const viewport: Viewport = {
  width: 1024,
};

export default function Antes() {
  return <AntesPage />;
}
