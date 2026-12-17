import Link from "next/link";
import { brand, SHADECK_URL } from "@/lib/utils/fictional-content";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col bg-background-dark px-6 py-8 text-text-inverse md:px-12">
      <Link href="/" className="font-display text-[1.7rem] font-medium leading-none tracking-[-0.02em]">
        {brand.name}
      </Link>

      <div className="flex flex-1 flex-col justify-center py-20">
        <p className="font-display text-[clamp(5rem,22vw,14rem)] font-bold leading-[0.85] tracking-[-0.05em] text-accent">
          404
        </p>
        <h1 className="mt-6 font-display text-[clamp(1.8rem,4.5vw,3rem)] font-medium leading-tight tracking-[-0.02em]">
          Esta página no está en el menú.
        </h1>
        <p className="mt-4 max-w-[32rem] text-[1.05rem] leading-relaxed text-text-inverse/75">
          Puede que el enlace esté mal escrito o que la página nunca haya existido, como Grano Norte.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center rounded-full bg-accent px-6 py-3.5 text-[15px] font-semibold text-background-dark transition-colors hover:bg-[#d9ad75]"
          >
            Volver al inicio
          </Link>
          <Link
            href="/antes"
            className="inline-flex items-center rounded-full border border-text-inverse/30 px-6 py-3.5 text-[15px] font-semibold transition-colors hover:border-text-inverse/70"
          >
            Ver la versión de antes
          </Link>
        </div>
      </div>

      <p className="text-sm text-text-inverse/60">
        Concepto ficticio. Diseño y desarrollo por{" "}
        <a href={SHADECK_URL} target="_blank" rel="noopener" className="text-text-inverse underline underline-offset-4">
          Shadeck
        </a>
        .
      </p>
    </main>
  );
}
