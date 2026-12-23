"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { faqs } from "@/lib/utils/fictional-content";
import Reveal from "@/components/ui/Reveal";

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section id="preguntas" className="scroll-mt-6 border-t border-cream/10 grain bg-ink px-6 py-24 md:px-12 md:py-36">
      <Reveal className="mx-auto grid max-w-[80rem] gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-20">
        <h2 className="font-display text-[clamp(2.5rem,6vw,4.75rem)] font-light leading-[1] tracking-[-0.025em]">
          Preguntas frecuentes
        </h2>

        <ul className="border-t border-cream/10">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const buttonId = `${baseId}-q${index}`;
            const panelId = `${baseId}-a${index}`;
            return (
              <li key={faq.question} className="border-b border-cream/10">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="group flex w-full items-start justify-between gap-6 py-6 text-left"
                  >
                    <span className="font-display text-[1.3rem] font-light leading-snug md:text-[1.55rem]">
                      {faq.question}
                    </span>
                    <motion.span
                      aria-hidden="true"
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border border-cream/20 text-cream/80 transition-colors group-hover:border-cream/60"
                    >
                      <Plus className="size-4" strokeWidth={1.5} />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      key="panel"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[40rem] pb-7 pr-12 text-[1.02rem] leading-[1.7] text-cream/65">{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}
