"use client";

import type { ReactNode } from "react";
import { useConceptModal } from "./ConceptModal";

interface PedirButtonProps {
  className?: string;
  children?: ReactNode;
  /** Nombre accesible completo, p. ej. "Pedir Lavado Casanare". */
  label?: string;
}

/** Botón "Pedir": no simula compras, abre el modal del concepto. */
export default function PedirButton({ className, children = "Pedir", label }: PedirButtonProps) {
  const { open } = useConceptModal();
  return (
    <button type="button" onClick={open} className={className} aria-label={label} aria-haspopup="dialog">
      {children}
    </button>
  );
}
