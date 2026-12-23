import { brand, location, SHADECK_URL } from "@/lib/utils/fictional-content";

export default function Footer() {
  return (
    <footer className="border-t border-cream/10 grain bg-ink-2 px-6 pb-10 pt-20 text-cream md:px-12 md:pt-28">
      <div className="mx-auto grid max-w-[80rem] gap-12 md:grid-cols-3 md:gap-16">
        <div>
          <p className="font-display text-[2.2rem] font-light leading-none tracking-[-0.015em]">{brand.name}</p>
          <p className="mt-4 max-w-[18rem] text-[0.98rem] leading-[1.7] text-cream/60">{brand.tagline}</p>
        </div>

        <div className="text-[0.98rem] leading-[1.7] text-cream/65">
          <p className="label-mono text-cream/45">Contacto</p>
          <p className="mt-3">{location.address}</p>
          <p>{location.phone}</p>
          <p>{location.email}</p>
        </div>

        <div>
          <p className="font-display text-[1.5rem] font-light leading-snug">¿Te gusta este concepto?</p>
          <p className="mt-3 max-w-[20rem] text-[0.98rem] leading-[1.7] text-cream/60">
            Grano Norte no existe. Es una pieza de muestra, hecha con código de principio a fin.
          </p>
          <a
            href={SHADECK_URL}
            target="_blank"
            rel="noopener"
            className="mt-5 inline-block border-b border-gold/60 pb-1 font-medium text-gold transition-colors hover:border-cream hover:text-cream"
          >
            Conocer a Shadeck
          </a>
        </div>
      </div>

      <p className="mx-auto mt-20 max-w-[80rem] border-t border-cream/10 pt-8 text-center text-sm text-cream/50">
        Concepto ficticio. Diseño y desarrollo por{" "}
        <a href={SHADECK_URL} target="_blank" rel="noopener" className="text-cream underline decoration-cream/40 underline-offset-4 hover:decoration-cream">
          Shadeck
        </a>
        .
      </p>
    </footer>
  );
}
