"use client";

import { useContext } from "react";
import { LenisContext, type LenisController } from "@/components/providers/LenisProvider";

const noop: LenisController = {
  get: () => null,
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
};

/** Acceso al smooth scroll global. Fuera del provider devuelve un controlador vacío. */
export function useLenis(): LenisController {
  return useContext(LenisContext) ?? noop;
}
