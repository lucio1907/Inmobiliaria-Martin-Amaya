import SearchHero from "@/components/SearchHero";
import PropertyCard from "@/components/PropertyCard";
import Services from "@/components/Services";
import { getProperties } from "@/app/actions/properties";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import TextReveal from "@/components/motion/TextReveal";
import AboutUs from "@/components/AboutUs";
import ContactSection from "@/components/ContactSection";

export const revalidate = 3600; // revalidate at most every hour

export default async function Home() {
  const featuredProperties = await getProperties({ featured: true });

  return (
    <div className="flex flex-col">
      <SearchHero />

      <section id="propiedades" className="container-custom border-t border-line py-20 md:py-28">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <div>
            <ScrollReveal>
              <span className="eyebrow mb-4 block">Selección Exclusiva</span>
            </ScrollReveal>
            <TextReveal
              as="h2"
              text="Propiedades Destacadas"
              className="heading-display text-4xl md:text-5xl lg:text-6xl"
            />
          </div>
          <ScrollReveal delay={0.15}>
            <Link
              href="/propiedades"
              className="group inline-flex items-center gap-2 text-sm text-ink transition-colors duration-300 hover:text-accent"
            >
              <span className="link-underline">Ver catálogo completo</span>
              <ArrowRight
                size={16}
                strokeWidth={1.5}
                className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1"
              />
            </Link>
          </ScrollReveal>
        </div>

        {featuredProperties.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 md:gap-x-8 lg:grid-cols-3">
            {featuredProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <ScrollReveal className="rounded-xl border border-dashed border-line-strong px-6 py-16 text-center md:py-24">
            <p className="text-sm text-ink-soft md:text-base">No hay propiedades destacadas en este momento.</p>
          </ScrollReveal>
        )}
      </section>

      <Services />

      <AboutUs />

      {/* Call-to-action band */}
      <section className="bg-accent text-canvas">
        <div className="container-custom grid grid-cols-1 items-end gap-10 py-20 md:grid-cols-12 md:py-28">
          <div className="md:col-span-8">
            <TextReveal
              as="h2"
              text="¿Buscas vender o alquilar?"
              className="heading-display mb-6 text-4xl text-canvas md:text-5xl lg:text-6xl"
            />
            <ScrollReveal delay={0.1}>
              <p className="max-w-xl text-base leading-relaxed text-canvas/75 md:text-lg">
                Obtén una tasación profesional y descubre cómo podemos ayudarte a encontrar al comprador ideal con nuestra estrategia de marketing premium.
              </p>
            </ScrollReveal>
          </div>
          <ScrollReveal delay={0.2} className="md:col-span-4 md:flex md:justify-end">
            <Link
              href="/#contacto"
              className="btn group w-full bg-canvas text-ink hover:bg-accent-soft sm:w-auto"
            >
              Contactar ahora
              <ArrowRight
                size={16}
                strokeWidth={1.5}
                className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1"
              />
            </Link>
          </ScrollReveal>
        </div>
      </section>

      <ContactSection />
    </div>
  );
}
