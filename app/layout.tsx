import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import LenisProvider from "@/components/providers/LenisProvider";
import { ConceptModalProvider } from "@/components/ui/ConceptModal";
import "./globals.css";

// Fraunces variable: se usan los pesos 500 y 700, con eje de tamaño óptico.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Grano Norte · Café de especialidad en Villavicencio",
  description:
    "Café de especialidad tostado artesanalmente en Villavicencio. Perfilamos cada origen para resaltar lo que ya trae de origen.",
  // Negocio ficticio: que ningún buscador lo indexe como si fuera real.
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  icons: { icon: { url: "/favicon-granonorte.svg", type: "image/svg+xml" } },
};

export const viewport: Viewport = {
  themeColor: "#1A1410",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={`${fraunces.variable} ${inter.variable}`}>
      <body>
        <LenisProvider>
          <ConceptModalProvider>{children}</ConceptModalProvider>
        </LenisProvider>
      </body>
    </html>
  );
}
