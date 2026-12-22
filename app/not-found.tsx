import Link from "next/link";
import { brand, SHADECK_URL } from "@/lib/utils/fictional-content";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col bg-ink px-6 py-8 text-cream md:px-12">
      <Link href="/" className="font-display text-[1.7rem] font-normal leading-none tracking-[-0.01em]">
        {brand.name}
      </Link>

      <div className="flex flex-1 flex-col justify-center py-20">
        <p className="font-display text-[clamp(5rem,22vw,14rem)] font-light leading-[0.85] tracking-[-0.04em] text-gold">
          404
        </p>
        <h1 className="mt-6 font-display text-[clamp(1.8rem,4.5vw,3rem)] font-light leading-tight tracking-[-0.015em]">
          Esta página no está en el menú.
        </h1>
        <p className="mt-4 max-w-[32rem] text-[1.05rem] leading-[1.7] text-cream/65">
          Puede que el enlace esté mal escrito o que la página nunca haya existido, como Grano Norte.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center rounded-full bg-cream px-6 py-3.5 text-[15px] font-medium text-ink transition-colors hover:bg-[#f3ead9]"
          >
            Volver al inicio
          </Link>
          <Link
            href="/antes"
            className="inline-flex items-center rounded-full border border-cream/25 px-6 py-3.5 text-[15px] font-medium transition-colors hover:border-cream/70"
          >
            Ver la versión de antes
          </Link>
        </div>
      </div>

      <p className="text-sm text-cream/50">
        Concepto ficticio. Diseño y desarrollo por{" "}
        <a href={SHADECK_URL} target="_blank" rel="noopener" className="text-cream underline decoration-cream/40 underline-offset-4">
          Shadeck
        </a>
        .
      </p>
    </main>
  );
}
