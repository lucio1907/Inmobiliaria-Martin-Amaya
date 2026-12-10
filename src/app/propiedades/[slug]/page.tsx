import { getPropertyBySlug, getProperties } from "@/app/actions/properties";
import { getSettings } from '@/app/actions/settings'
import BentoGallery from "@/components/BentoGallery";
import ScrollReveal from "@/components/ScrollReveal";
import TextReveal from "@/components/motion/TextReveal";
import { MapPin, BedDouble, Bath, Square, Car, CheckCircle2, MessageCircle, ArrowLeft, BedSingle, CalendarDays, Hammer, Receipt, Layers, DoorOpen, Compass } from "lucide-react";
import { AMENITY_OPTIONS, CONDITION_OPTIONS, DISPOSITION_OPTIONS, ORIENTATION_OPTIONS, TERM_OPTIONS, garageCount, labelFor } from "@/lib/property-options";
import { notFound } from "next/navigation";
import Link from "next/link";

export const revalidate = 3600; // revalidate at most every hour

export async function generateStaticParams() {
  const properties = await getProperties();
  return properties.map((property) => ({
    slug: property.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) return { title: "Propiedad no encontrada" };

  return {
    title: `${property.title} | Amaya`,
    description: property.description.substring(0, 160),
    openGraph: {
      images: [property.images?.[0] || ""],
    },
  };
}

export default async function PropertyPage({ params }: { params: { slug: string } }) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug)
  const settings = await getSettings()
  
  if (!property) return notFound()

  const formattedPrice = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: property.currency,
    maximumFractionDigits: 0,
  }).format(property.price);

  // WhatsApp Message
  const waNumber = settings.whatsapp.number || "5491112345678"
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const waMessage = `🏡 *Consulta Inmobiliaria - Martin Amaya*

📍 *${property.title}*
🔗 Ver ficha: ${siteUrl}/propiedades/${property.slug}

Hola! Me interesa obtener más información sobre esta propiedad. ¿Podrían brindarme más detalles o coordinar una visita? Muchas gracias.`

  const whatsappMessage = encodeURIComponent(waMessage);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "name": property.title,
    "description": property.description,
    "url": `${process.env.NEXT_PUBLIC_SITE_URL}/propiedades/${property.slug}`,
    "image": property.images?.[0] || "",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": property.location.city,
      "streetAddress": property.location.address,
    },
    "offers": {
      "@type": "Offer",
      "price": property.price,
      "priceCurrency": property.currency,
      "availability": property.status === 'available' ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    }
  };

  const f = property.features;
  const isLote = property.type === 'Lote';
  const isDepto = property.type === 'Depto';
  const garages = garageCount(f);

  // Optional fields only show up when they were filled in
  const specs = [
    { icon: Square, label: 'Superficie', value: `${f.m2_total} m²`, show: true },
    { icon: Square, label: 'Sup. cubierta', value: `${f.m2_covered} m²`, show: !isLote && !!f.m2_covered },
    { icon: Square, label: 'Sup. semicubierta', value: `${f.m2_semicovered} m²`, show: !isLote && !!f.m2_semicovered },
    { icon: Square, label: 'Terreno', value: `${f.m2_land} m²`, show: !isLote && !isDepto && !!f.m2_land },
    { icon: BedDouble, label: 'Ambientes', value: f.rooms, show: !isLote },
    { icon: BedSingle, label: 'Dormitorios', value: f.bedrooms, show: !isLote && !!f.bedrooms },
    { icon: Bath, label: 'Baños', value: f.bathrooms, show: !isLote },
    { icon: Car, label: 'Cocheras', value: garages > 0 ? garages : 'No', show: !isLote },
    { icon: CalendarDays, label: 'Antigüedad', value: f.age === 0 ? 'A estrenar' : `${f.age} ${f.age === 1 ? 'año' : 'años'}`, show: !isLote && f.age != null },
    { icon: Hammer, label: 'Estado', value: labelFor(CONDITION_OPTIONS, f.condition), show: !isLote && !!f.condition },
    { icon: Receipt, label: 'Expensas', value: `$ ${new Intl.NumberFormat('es-AR').format(property.expenses ?? 0)}`, show: !isLote && !!property.expenses },
    { icon: Layers, label: 'Piso', value: f.floor, show: isDepto && !!f.floor },
    { icon: DoorOpen, label: 'Disposición', value: labelFor(DISPOSITION_OPTIONS, f.disposition), show: isDepto && !!f.disposition },
    { icon: Compass, label: 'Orientación', value: labelFor(ORIENTATION_OPTIONS, f.orientation), show: isDepto && !!f.orientation },
    { icon: MapPin, label: 'Frente', value: `${property.features.dimensions?.front} m`, show: property.type === 'Lote' && property.features.dimensions?.front },
    { icon: MapPin, label: 'Fondo', value: `${property.features.dimensions?.depth} m`, show: property.type === 'Lote' && property.features.dimensions?.depth }
  ].filter(item => item.show);

  const amenities = AMENITY_OPTIONS.filter(option => !isLote && property.amenities?.includes(option.value));
  const terms = TERM_OPTIONS.filter(option => property.terms?.includes(option.value));

  const priceBlock = (
    <div className="flex flex-col gap-2">
      <span className="eyebrow">Inversión</span>
      <div className="flex flex-wrap items-baseline gap-2 text-ink">
        <span className="text-sm font-medium text-ink-faint">{property.currency}</span>
        <span className="font-display text-5xl leading-none tabular-nums break-all md:text-6xl">{new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(property.price)}</span>
      </div>
    </div>
  );

  return (
    <div className="pb-28 lg:pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="container-custom pt-10 pb-10 md:pt-14 md:pb-14">
        <Link
          href="/propiedades"
          className="group mb-10 inline-flex items-center gap-2 text-sm text-ink-soft transition-colors duration-300 hover:text-ink md:mb-14"
        >
          <ArrowLeft size={16} strokeWidth={1.5} className="transition-transform duration-500 ease-out-expo group-hover:-translate-x-1" />
          <span className="link-underline">Volver al catálogo</span>
        </Link>

        <div className="max-w-4xl">
          <ScrollReveal className="mb-6 flex flex-wrap gap-2 md:mb-8">
            <span className="rounded-full border border-line-strong px-3 py-1 text-xs font-medium text-ink">
              {property.operation}
            </span>
            <span className="rounded-full border border-line px-3 py-1 text-xs font-medium text-ink-soft">
              {property.type}
            </span>
            {property.featured && (
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-canvas">
                Destacada
              </span>
            )}
          </ScrollReveal>

          <TextReveal
            as="h1"
            text={property.title}
            immediate
            delay={0.1}
            className="heading-display mb-5 text-4xl sm:text-5xl md:mb-6 md:text-6xl lg:text-7xl"
          />

          <ScrollReveal delay={0.3} className="flex items-center gap-2 text-base text-ink-soft md:text-lg">
            <MapPin size={18} strokeWidth={1.5} className="shrink-0 text-ink-faint" />
            <span>
              {property.location.address ? `${property.location.address}, ${property.location.city}` : property.location.city}
            </span>
          </ScrollReveal>
        </div>

        {/* On large screens the price lives in the sticky sidebar */}
        <ScrollReveal delay={0.4} className="mt-10 lg:hidden">
          {priceBlock}
        </ScrollReveal>
      </section>

      <section className="container-custom">
        <BentoGallery images={property.images} title={property.title} />
      </section>

      <section className="container-custom pt-16 pb-24 md:pt-24 md:pb-32">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-3 lg:gap-20">
          <div className="space-y-20 lg:col-span-2">
            <ScrollReveal>
              <div className="mb-8 flex items-center gap-6">
                <h2 className="heading-display shrink-0 text-3xl md:text-4xl">Descripción</h2>
                <div className="hairline" />
              </div>
              <div className="max-w-none text-base leading-relaxed text-ink-soft md:text-lg">
                {property.description}
              </div>
            </ScrollReveal>

            <ScrollReveal>
              <div className="mb-8 flex items-center gap-6">
                <h2 className="heading-display shrink-0 text-3xl md:text-4xl">Detalles Técnicos</h2>
                <div className="hairline" />
              </div>
              <dl className="grid grid-cols-1 gap-x-12 sm:grid-cols-2">
                {specs.map((item, i) => (
                  <div key={i} className="flex items-center justify-between gap-4 border-b border-line py-4">
                    <dt className="flex items-center gap-3 text-sm text-ink-soft">
                      <item.icon size={16} strokeWidth={1.5} className="shrink-0 text-ink-faint" />
                      {item.label}
                    </dt>
                    <dd className="font-display text-xl tabular-nums text-ink">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </ScrollReveal>

            {(amenities.length > 0 || terms.length > 0) && (
              <ScrollReveal>
                <div className="mb-8 flex items-center gap-6">
                  <h2 className="heading-display shrink-0 text-3xl md:text-4xl">Comodidades</h2>
                  <div className="hairline" />
                </div>
                {amenities.length > 0 && (
                  <ul className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3">
                    {amenities.map(option => (
                      <li key={option.value} className="flex items-center gap-3 text-sm text-ink-soft md:text-base">
                        <span aria-hidden className="h-px w-3 shrink-0 bg-accent" />
                        {option.label}
                      </li>
                    ))}
                  </ul>
                )}
                {terms.length > 0 && (
                  <div className={`flex flex-wrap gap-2 ${amenities.length > 0 ? 'mt-8 border-t border-line pt-6' : ''}`}>
                    {terms.map(option => (
                      <span key={option.value} className="rounded-full border border-accent/40 bg-accent-soft px-3.5 py-1.5 text-sm text-accent-strong">
                        {option.label}
                      </span>
                    ))}
                  </div>
                )}
              </ScrollReveal>
            )}

            <ScrollReveal>
              <div className="mb-8 flex items-center gap-6">
                <h2 className="heading-display shrink-0 text-3xl md:text-4xl">Ubicación</h2>
                <div className="hairline" />
              </div>
              <div className="relative h-[300px] overflow-hidden rounded-xl border border-line bg-muted md:h-[440px]">
                <iframe
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  allowFullScreen
                  src={`https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${encodeURIComponent(property.location.coordinates || `${property.location.address}, ${property.location.city}`)}`}
                ></iframe>
              </div>
            </ScrollReveal>
          </div>

          <aside className="lg:col-span-1">
            <div className="card sticky top-28 flex flex-col p-6 sm:p-8">
              <div className="mb-8 hidden border-b border-line pb-8 lg:block">
                {priceBlock}
              </div>

              <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft">
                <MessageCircle size={20} strokeWidth={1.5} className="text-accent" />
              </div>

              <h3 className="heading-display mb-3 text-3xl md:text-4xl">
                ¿Te interesa?
              </h3>

              <p className="mb-8 text-base leading-relaxed text-ink-soft">
                Ponte en contacto con nuestros asesores para coordinar una visita o recibir más detalles.
              </p>

              <ul className="mb-8 divide-y divide-line border-y border-line">
                <li className="flex items-center gap-3 py-3 text-sm text-ink-soft">
                  <CheckCircle2 size={16} strokeWidth={1.5} className="shrink-0 text-accent" />
                  <span>Trato personal y confidencial</span>
                </li>
                <li className="flex items-center gap-3 py-3 text-sm text-ink-soft">
                  <CheckCircle2 size={16} strokeWidth={1.5} className="shrink-0 text-accent" />
                  <span>Asesoramiento premium en todo momento</span>
                </li>
              </ul>

              <a
                href={`https://wa.me/${waNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-accent w-full py-4"
              >
                <span>Hablar por WhatsApp</span>
              </a>

            </div>
          </aside>
        </div>
      </section>

      {/* Mobile/tablet: the sidebar sits below the content, so keep the contact action pinned to the bottom */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/95 backdrop-blur-md lg:hidden">
        <div className="container-custom flex items-center justify-between gap-4 py-3">
          <div className="min-w-0">
            <span className="block text-xs text-ink-faint">{property.currency}</span>
            <span className="block truncate font-display text-2xl leading-none tabular-nums text-ink">
              {new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(property.price)}
            </span>
          </div>
          <a
            href={`https://wa.me/${waNumber}?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent shrink-0"
          >
            Hablar por WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
