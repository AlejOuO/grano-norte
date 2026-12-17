import { location, mapEmbedUrl, openingHours } from "@/lib/utils/fictional-content";
import Reveal from "@/components/ui/Reveal";

export default function HoursLocation() {
  return (
    <section id="visitanos" className="scroll-mt-6 bg-primary px-6 py-24 text-text-inverse md:px-12 md:py-36">
      <Reveal className="mx-auto grid max-w-[78rem] gap-14 md:grid-cols-2 md:gap-20">
        <div>
          <h2 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-medium leading-[1] tracking-[-0.03em]">
            Pasa por la tostadora
          </h2>
          <p className="mt-6 max-w-[30rem] text-[1.05rem] leading-relaxed text-text-inverse/75">
            Tomas una taza en la barra, compras tu bolsa recién tostada y, si es sábado en la mañana, ves el
            tueste en vivo.
          </p>

          <dl className="mt-12 divide-y divide-text-inverse/15 border-y border-text-inverse/15">
            {openingHours.map((row) => (
              <div key={row.days} className="flex items-baseline justify-between gap-6 py-5">
                <dt className="font-display text-[1.3rem] font-medium">{row.days}</dt>
                <dd className="text-[1.02rem] tabular-nums text-text-inverse/80">{row.hours}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex flex-col">
          <address className="not-italic">
            <p className="font-display text-[1.6rem] font-medium leading-snug">{location.address}</p>
            <p className="mt-3 text-[1.02rem] text-text-inverse/75">
              {location.phone} · {location.email}
            </p>
          </address>
          <div className="mt-8 min-h-[320px] flex-1 overflow-hidden rounded-[22px] bg-background-dark">
            <iframe
              title={`Mapa: ${location.address}`}
              src={mapEmbedUrl}
              className="h-full min-h-[320px] w-full border-0 [filter:sepia(0.35)_saturate(0.8)_contrast(1.02)]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
