// Contenido 100% ficticio de Grano Norte. Grano Norte no existe: es un concepto
// de demostración. Ningún dato de este archivo debe usarse como dato real.

export interface Brand {
  name: string;
  tagline: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  notes: string[];
  price: string;
  weight: string;
  limited: boolean;
  /** Color de acento del grano en la ilustración del producto. */
  tone: string;
  process: string;
}

export interface OpeningHours {
  days: string;
  hours: string;
}

export interface Location {
  address: string;
  phone: string;
  email: string;
  mapQuery: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface HeroCopy {
  title: string;
  subtitleLines: [string, string];
  primaryCta: string;
  secondaryCta: string;
}

export const brand: Brand = {
  name: "Grano Norte",
  tagline: "Café de especialidad, tostado en Villavicencio",
  description:
    "Tostadora artesanal que selecciona cafés del piedemonte llanero y los perfila para resaltar lo que cada origen trae de origen.",
};

export const hero: HeroCopy = {
  title: "Café que no se esconde",
  subtitleLines: ["Perfilamos cada tueste para que", "cada taza cuente de dónde viene."],
  primaryCta: "Ver productos",
  secondaryCta: "Visitar la tostadora",
};

export const products: Product[] = [
  {
    id: "lavado-casanare",
    name: "Lavado Casanare",
    notes: ["panela", "mandarina", "chocolate con leche"],
    price: "$18.000",
    weight: "250 g",
    limited: false,
    tone: "#7A4A26",
    process: "Lavado",
  },
  {
    id: "honey-del-meta",
    name: "Honey del Meta",
    notes: ["miel de abeja", "caramelo", "durazno"],
    price: "$22.000",
    weight: "250 g",
    limited: false,
    tone: "#B07434",
    process: "Honey",
  },
  {
    id: "natural-villavicencio",
    name: "Natural Villavicencio",
    notes: ["fresa deshidratada", "uva pasa", "chocolate oscuro"],
    price: "$20.000",
    weight: "250 g",
    limited: false,
    tone: "#7C2F24",
    process: "Natural",
  },
  {
    id: "piedemonte-especial",
    name: "Piedemonte Especial",
    notes: ["flores blancas", "naranja", "caramelo"],
    price: "$28.000",
    weight: "250 g",
    limited: true,
    tone: "#3B1F0E",
    process: "Edición limitada",
  },
];

export const openingHours: OpeningHours[] = [
  { days: "Lunes a viernes", hours: "7:00 am a 7:00 pm" },
  { days: "Sábado", hours: "8:00 am a 6:00 pm" },
  { days: "Domingo", hours: "9:00 am a 2:00 pm" },
];

export const location: Location = {
  address: "Cra 32 #34-15, Barzal Alto, Villavicencio",
  phone: "(8) 672 4500",
  // Correo ficticio: solo se muestra, nunca se enlaza ni se usa.
  email: "hola@granonorte.co",
  mapQuery: "Cra 32 #34-15, Barzal Alto, Villavicencio, Meta",
};

export const faqs: FaqItem[] = [
  {
    question: "¿Qué los diferencia de otros cafés?",
    answer:
      "Trabajamos directamente con fincas del piedemonte llanero, tostamos lotes pequeños y perfilamos cada café para resaltar lo que su origen ya tiene, sin ocultar matices con tostado oscuro uniforme.",
  },
  {
    question: "¿Hacen envíos a otras ciudades?",
    answer:
      "Sí, enviamos a toda Colombia. El café viaja máximo 3 días desde que se tuesta hasta que llega a tu puerta.",
  },
  {
    question: "¿Cuál me recomiendan si nunca he tomado café de especialidad?",
    answer:
      "El Lavado Casanare es un buen punto de entrada: dulce, balanceado, sin acidez marcada. La mayoría de personas lo disfruta desde la primera taza.",
  },
  {
    question: "¿Puedo visitar la tostadora?",
    answer:
      "Sí, atendemos visitas con cita previa los sábados por la mañana. Enseñamos el proceso de tueste y hacemos una cata guiada.",
  },
  {
    question: "¿Tienen opciones para cafeterías o restaurantes?",
    answer:
      "Sí, manejamos precios por mayor para negocios. Escríbenos y armamos una propuesta según el volumen mensual.",
  },
];

export const mapEmbedUrl: string = `https://www.google.com/maps?q=${encodeURIComponent(
  location.mapQuery,
)}&output=embed`;

/** Enlace para abrir la dirección en Google Maps (pestaña nueva). */
export const mapLinkUrl: string = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  location.mapQuery,
)}`;

export const SHADECK_URL = "https://shadeck.dev";
