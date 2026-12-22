import Image from "next/image";
import clsx from "clsx";
import { products } from "@/lib/utils/fictional-content";
import PedirButton from "@/components/ui/PedirButton";
import Reveal from "@/components/ui/Reveal";

export default function Products() {
  return (
    <section id="productos" className="scroll-mt-6 bg-ink px-6 pb-24 pt-28 md:px-12 md:pb-36 md:pt-40">
      <Reveal className="mx-auto max-w-[80rem]">
        <div className="grid gap-6 md:grid-cols-[1.15fr_1fr] md:items-end md:gap-16">
          <h2 className="font-display text-[clamp(2.5rem,6vw,4.75rem)] font-light leading-[1] tracking-[-0.025em]">
            Los cafés de esta temporada
          </h2>
          <p className="max-w-[32rem] text-[1.02rem] leading-[1.7] text-cream/65">
            Cuatro lotes del piedemonte llanero, tostados en tandas pequeñas. Cada uno lleva el perfil que mejor
            muestra su origen. Bolsas de 250 g, en grano o molido para tu método.
          </p>
        </div>

        <ul className="mt-16 grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:-mx-6 lg:mt-24 lg:grid-cols-4 lg:gap-x-0">
          {products.map((product, index) => (
            <li
              key={product.id}
              className={clsx("flex flex-col lg:px-6", index > 0 && "lg:border-l lg:border-cream/10")}
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-ink-2">
                <Image
                  src={`/stills/products/${product.id}.webp`}
                  alt={`Granos de ${product.name}, tueste ${product.process === "Edición limitada" ? "de edición limitada" : product.process.toLowerCase()}`}
                  fill
                  sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 92vw"
                  className="object-cover"
                />
              </div>

              <p className="label-mono mt-7 text-honey">{product.process}</p>
              <h3 className="mt-3 font-display text-[1.7rem] font-normal leading-[1.1] tracking-[-0.01em]">
                {product.name}
              </h3>
              <p className="mt-3 font-display text-[1.02rem] font-light italic leading-snug text-cream/60">
                {product.notes.join(", ")}
              </p>

              <div className="mt-auto flex items-end justify-between gap-4 pt-8">
                <p className="leading-none">
                  <span className="block font-display text-[2rem] font-normal tracking-[-0.01em]">{product.price}</span>
                  <span className="label-mono mt-2 block text-cream/45">Bolsa de {product.weight}</span>
                </p>
                <PedirButton
                  label={`Pedir ${product.name}`}
                  className="rounded-full border border-cream/25 px-5 py-2.5 text-[14px] font-medium text-cream transition-colors duration-300 hover:border-cream hover:bg-cream hover:text-ink"
                />
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
