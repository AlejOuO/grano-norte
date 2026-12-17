import clsx from "clsx";
import { products, type Product } from "@/lib/utils/fictional-content";
import PedirButton from "@/components/ui/PedirButton";
import Reveal from "@/components/ui/Reveal";

/** Ilustración geométrica del grano, teñida según el proceso del café. */
function BeanArt({ product, index }: { product: Product; index: number }) {
  const rotation = [-28, 14, -8, 32][index % 4];
  return (
    <svg viewBox="0 0 240 200" className="h-full w-full" aria-hidden="true">
      <rect width="240" height="200" fill={product.tone} opacity="0.1" />
      <circle cx="196" cy="34" r="56" fill={product.tone} opacity="0.08" />
      <g transform={`translate(120 102) rotate(${rotation})`}>
        <ellipse cx="0" cy="6" rx="66" ry="44" fill="#1A1410" opacity="0.12" />
        <ellipse rx="64" ry="42" fill={product.tone} />
        <ellipse cx="-14" cy="-14" rx="34" ry="12" fill="#ffffff" opacity="0.12" />
        <path
          d="M-50 2 C -24 -16, 22 20, 50 -2"
          fill="none"
          stroke="#1A1410"
          strokeOpacity="0.55"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
      {product.limited && (
        <g fill="#C99A5F">
          <circle cx="40" cy="40" r="5" />
          <circle cx="58" cy="30" r="3" />
          <circle cx="204" cy="164" r="4" />
        </g>
      )}
    </svg>
  );
}

export default function Products() {
  return (
    <section id="productos" className="scroll-mt-6 bg-background px-6 py-24 md:px-12 md:py-36">
      <Reveal className="mx-auto max-w-[78rem]">
        <div className="grid gap-6 md:grid-cols-[1.1fr_1fr] md:items-end md:gap-16">
          <h2 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-medium leading-[1] tracking-[-0.03em]">
            Los cafés de esta temporada
          </h2>
          <p className="max-w-[34rem] text-[1.05rem] leading-relaxed text-text/75">
            Cuatro lotes del piedemonte llanero, tostados en tandas pequeñas. Cada uno lleva el perfil que mejor
            muestra su origen. Bolsas de 250 g, en grano o molido para tu método.
          </p>
        </div>

        <ul className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-x-0">
          {products.map((product, index) => (
            <li
              key={product.id}
              className={clsx(
                "flex flex-col lg:px-7",
                index > 0 && "lg:border-l lg:border-text/15",
                index === 0 && "lg:pl-0",
                index === products.length - 1 && "lg:pr-0",
              )}
            >
              <div className="aspect-[6/5] overflow-hidden rounded-[18px]">
                <BeanArt product={product} index={index} />
              </div>

              <p className={clsx("mt-6 text-sm font-semibold", product.limited ? "text-[#9a6b2f]" : "text-[#4c6a2e]")}>
                {product.process}
              </p>
              <h3 className="mt-1.5 font-display text-[1.65rem] font-medium leading-[1.1] tracking-[-0.015em]">
                {product.name}
              </h3>
              <p className="mt-3 font-display text-[1.02rem] italic leading-snug text-text/70">
                {product.notes.join(", ")}
              </p>

              <div className="mt-auto flex items-end justify-between gap-4 pt-7">
                <p className="leading-none">
                  <span className="font-display text-[2.1rem] font-bold tracking-[-0.02em]">{product.price}</span>
                  <span className="ml-1.5 text-sm text-text/60">/ {product.weight}</span>
                </p>
                <PedirButton
                  label={`Pedir ${product.name}`}
                  className="rounded-full bg-primary px-5 py-2.5 text-[15px] font-semibold text-text-inverse transition-colors duration-200 hover:bg-[#4d2a14]"
                />
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
