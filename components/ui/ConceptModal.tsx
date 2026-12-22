"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLenis } from "@/lib/hooks/useLenis";
import WhatsAppButton from "./WhatsAppButton";

interface ConceptModalContextValue {
  open: () => void;
  close: () => void;
}

const ConceptModalContext = createContext<ConceptModalContextValue | null>(null);

export function useConceptModal(): ConceptModalContextValue {
  const ctx = useContext(ConceptModalContext);
  if (!ctx) throw new Error("useConceptModal debe usarse dentro de ConceptModalProvider");
  return ctx;
}

export function ConceptModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const open = useCallback((): void => {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setIsOpen(true);
  }, []);

  const close = useCallback((): void => {
    setIsOpen(false);
    returnFocusRef.current?.focus({ preventScroll: true });
  }, []);

  const value = useMemo<ConceptModalContextValue>(() => ({ open, close }), [open, close]);

  return (
    <ConceptModalContext.Provider value={value}>
      {children}
      <AnimatePresence>{isOpen && <ConceptModal onClose={close} />}</AnimatePresence>
    </ConceptModalContext.Provider>
  );
}

/**
 * Se abre con cualquier botón "Pedir". Grano Norte no vende nada: el modal lo
 * dice y ofrece seguir la conversación con Shadeck por WhatsApp.
 */
function ConceptModal({ onClose }: { onClose: () => void }) {
  const lenis = useLenis();
  const dialogRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lenis.stop();
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    primaryRef.current?.querySelector<HTMLElement>("a,button")?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      // Foco atrapado dentro del modal.
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("a[href],button"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      root.style.overflow = previousOverflow;
      lenis.start();
    };
  }, [lenis, onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center p-5 font-sans"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <div
        className="absolute inset-0 bg-ink/60 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="concept-modal-title"
        aria-describedby="concept-modal-body"
        className="relative w-full max-w-[32rem] rounded-[10px] border border-cream/10 bg-ink-2 px-7 pb-7 pt-8 text-cream shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] sm:px-9 sm:pb-9 sm:pt-10"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2 id="concept-modal-title" className="font-display text-[2rem] font-light leading-[1.1] tracking-[-0.01em]">
          ¿Te gusta este concepto?
        </h2>
        <div id="concept-modal-body" className="mt-4 space-y-3 text-[15px] leading-[1.65] text-cream/70">
          <p>
            Grano Norte es un proyecto ficticio diseñado y desarrollado por Shadeck para mostrar lo que es
            posible construir hoy con código.
          </p>
          <p>Si quieres algo así para tu negocio, escríbenos por WhatsApp.</p>
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <div ref={primaryRef} className="contents">
            <WhatsAppButton className="sm:flex-1" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-full border border-cream/20 whitespace-nowrap px-6 py-3 text-[15px] font-medium text-cream transition-colors duration-300 hover:border-cream/60 sm:flex-1"
          >
            Seguir explorando
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
