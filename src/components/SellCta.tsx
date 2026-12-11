import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Logo from '@/components/Logo'
import ScrollReveal from '@/components/ScrollReveal'
import TextReveal from '@/components/motion/TextReveal'

/** Navy band inviting owners to sell or rent, with the brand logo above the contact button. */
export default function SellCta() {
  return (
    <section className="bg-navy text-on-navy">
      <div className="container-custom grid grid-cols-1 items-end gap-10 py-20 md:grid-cols-12 md:py-28">
        <div className="md:col-span-8">
          <TextReveal
            as="h2"
            text="¿Buscas vender o alquilar?"
            className="heading-display mb-6 text-4xl text-on-navy md:text-5xl lg:text-6xl"
          />
          <ScrollReveal delay={0.1}>
            <p className="max-w-xl text-base leading-relaxed text-on-navy-soft md:text-lg">
              Obtén una tasación profesional y descubre cómo podemos ayudarte a encontrar al comprador ideal con nuestra estrategia de marketing premium.
            </p>
          </ScrollReveal>
        </div>
        <ScrollReveal delay={0.2} className="md:col-span-4">
          <div data-cta-actions className="flex flex-col items-center gap-8 md:items-end">
            <Logo variant="stacked" tone="dark" animated />
            <Link href="/#contacto" className="btn-gold group w-full sm:w-auto">
              Contactar ahora
              <ArrowRight
                size={16}
                strokeWidth={1.5}
                className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1"
              />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
