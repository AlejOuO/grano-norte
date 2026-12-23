import { location, mapEmbedUrl, mapLinkUrl, openingHours } from "@/lib/utils/fictional-content";
import MapFacade from "@/components/ui/MapFacade";
import Reveal from "@/components/ui/Reveal";

export default function HoursLocation() {
  return (
    <section id="visitanos" className="scroll-mt-6 border-t border-cream/10 grain bg-ink-2 px-6 py-24 md:px-12 md:py-36">
      <Reveal className="mx-auto grid max-w-[80rem] gap-14 md:grid-cols-2 md:gap-20">
        <div>
          <h2 className="font-display text-[clamp(2.5rem,6vw,4.75rem)] font-light leading-[1] tracking-[-0.025em]">
            Pasa por la tostadora
          </h2>
          <p className="mt-6 max-w-[30rem] text-[1.02rem] leading-[1.7] text-cream/65">
            Tomas una taza en la barra, compras tu bolsa recién tostada y, si es sábado en la mañana, ves el tueste en
            vivo.
          </p>

          <dl className="mt-14 border-t border-cream/10">
            {openingHours.map((row) => (
              <div key={row.days} className="flex items-baseline justify-between gap-6 border-b border-cream/10 py-5">
                <dt className="font-display text-[1.3rem] font-light">{row.days}</dt>
                <dd className="label-mono tabular-nums text-cream/70">{row.hours}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex flex-col">
          <address className="not-italic">
            <p className="font-display text-[1.6rem] font-light leading-snug">{location.address}</p>
            <p className="label-mono mt-4 text-cream/50">{location.phone}</p>
            <p className="label-mono mt-1 normal-case tracking-[0.06em] text-cream/50">{location.email}</p>
          </address>
          <div className="mt-8 min-h-[340px] flex-1 bg-ink">
            {/* El mapa (oscurecido con filtros para vivir en la paleta) se carga a pedido. */}
            <MapFacade
              title={`Mapa: ${location.address}`}
              embedUrl={mapEmbedUrl}
              linkUrl={mapLinkUrl}
              area="Barzal Alto, Villavicencio"
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
