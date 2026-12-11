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
import SellCta from "@/components/SellCta";

export const revalidate = 3600; // revalidate at most every hour

export default async function Home() {
  const featuredProperties = await getProperties({ featured: true });

  return (
    <div className="flex flex-col">
      <SearchHero />

      <section id="propiedades" className="container-custom border-t border-line py-20 md:py-28">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <div>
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

      <SellCta />

      <ContactSection />
    </div>
  );
}
