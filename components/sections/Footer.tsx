import { brand, location, SHADECK_URL } from "@/lib/utils/fictional-content";

export default function Footer() {
  return (
    <footer className="bg-background-dark px-6 pb-10 pt-20 text-text-inverse md:px-12 md:pt-28">
      <div className="mx-auto grid max-w-[78rem] gap-12 md:grid-cols-3 md:gap-16">
        <div>
          <p className="font-display text-[2.2rem] font-medium leading-none tracking-[-0.02em]">{brand.name}</p>
          <p className="mt-4 max-w-[18rem] text-[0.98rem] leading-relaxed text-text-inverse/70">{brand.tagline}</p>
        </div>

        <div className="text-[0.98rem] leading-relaxed text-text-inverse/75">
          <p className="font-semibold text-text-inverse">Contacto</p>
          <p className="mt-3">{location.address}</p>
          <p>{location.phone}</p>
          <p>{location.email}</p>
        </div>

        <div>
          <p className="font-display text-[1.5rem] font-medium leading-snug">¿Te gusta este concepto?</p>
          <p className="mt-3 max-w-[20rem] text-[0.98rem] leading-relaxed text-text-inverse/70">
            Grano Norte no existe. Es una pieza de muestra, hecha con código de principio a fin.
          </p>
          <a
            href={SHADECK_URL}
            target="_blank"
            rel="noopener"
            className="mt-5 inline-block border-b border-accent pb-0.5 font-semibold text-accent transition-colors hover:text-text-inverse"
          >
            Conocer a Shadeck
          </a>
        </div>
      </div>

      <p className="mx-auto mt-20 max-w-[78rem] border-t border-text-inverse/15 pt-8 text-center text-sm text-text-inverse/60">
        Concepto ficticio. Diseño y desarrollo por{" "}
        <a href={SHADECK_URL} target="_blank" rel="noopener" className="text-text-inverse underline underline-offset-4">
          Shadeck
        </a>
        .
      </p>
    </footer>
  );
}
