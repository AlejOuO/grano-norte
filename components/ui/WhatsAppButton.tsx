import type { ReactNode } from "react";
import clsx from "clsx";
import { MessageCircle } from "lucide-react";
import { WHATSAPP_URL } from "@/lib/utils/whatsapp";

interface WhatsAppButtonProps {
  children?: ReactNode;
  className?: string;
  href?: string;
}

/** CTA que abre WhatsApp (app o web) con el mensaje del concepto precargado. */
export default function WhatsAppButton({
  children = "Hablar con Shadeck",
  className,
  href = WHATSAPP_URL,
}: WhatsAppButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={clsx(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-6 py-3 text-[15px] font-semibold text-text-inverse transition-colors duration-200 hover:bg-[#4d2a14]",
        className,
      )}
    >
      <MessageCircle aria-hidden="true" className="size-[18px]" strokeWidth={2} />
      {children}
    </a>
  );
}
