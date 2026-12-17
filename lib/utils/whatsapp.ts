/** WhatsApp del estudio Shadeck (+57 311 569 2084), sin "+" ni espacios como lo espera wa.me. */
export const SHADECK_WHATSAPP_NUMBER = "573115692084";

export const DEFAULT_WHATSAPP_MESSAGE =
  "Hola, vi el concepto Grano Norte en shadeck.dev y me interesa una página con ese nivel de calidad.";

/** Arma una URL de wa.me con el mensaje ya codificado. */
export function buildWhatsAppUrl(message: string = DEFAULT_WHATSAPP_MESSAGE): string {
  return `https://wa.me/${SHADECK_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * URL exacta del brief. encodeURIComponent produce exactamente esta cadena para el
 * mensaje por defecto; se deja escrita para que sea fácil de verificar.
 */
export const WHATSAPP_URL =
  "https://wa.me/573115692084?text=Hola%2C%20vi%20el%20concepto%20Grano%20Norte%20en%20shadeck.dev%20y%20me%20interesa%20una%20p%C3%A1gina%20con%20ese%20nivel%20de%20calidad.";
