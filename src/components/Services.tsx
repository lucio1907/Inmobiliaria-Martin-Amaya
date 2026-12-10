'use client'

import { Home, Calculator, Briefcase, Key, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import ScrollReveal from './ScrollReveal'
import TextReveal from './motion/TextReveal'

const services = [
  {
    title: 'Venta y Alquiler',
    description: 'Comercialización de propiedades exclusivas con alcance internacional.',
    icon: Home,
    link: '/#contacto'
  },
  {
    title: 'Tasaciones',
    description: 'Valoración precisa basada en análisis de mercado actualizados.',
    icon: Calculator,
    link: '/#contacto'
  },
  {
    title: 'Inversiones',
    description: 'Asesoramiento estratégico para maximizar la rentabilidad de su capital.',
    icon: Briefcase,
    link: '/#contacto'
  },
  {
    title: 'Administración',
    description: 'Gestión integral de alquileres para propietarios exigentes.',
    icon: Key,
    link: '/#contacto'
  }
]

export default function Services() {
  return (
    <section id="servicios" className="bg-muted py-20 md:py-28">
      <div className="container-custom w-full">
        <div className="mb-12 md:mb-16">
          <TextReveal
            as="h2"
            text="Nuestros Servicios"
            className="heading-display text-4xl md:text-5xl lg:text-6xl"
          />
        </div>

        <div className="grid grid-cols-1 border-l border-t border-line-strong lg:grid-cols-2">
          {services.map((service, index) => (
            <ScrollReveal
              key={index}
              delay={index * 0.08}
              direction="up"
              className="group flex flex-col gap-8 border-b border-r border-line-strong p-8 transition-colors duration-500 ease-out-expo hover:bg-surface md:p-10 lg:p-12"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-ink-faint">0{index + 1}</span>
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-accent transition-colors duration-500 ease-out-expo group-hover:border-accent group-hover:bg-accent group-hover:text-canvas">
                  <service.icon size={18} strokeWidth={1.5} />
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-3xl leading-tight text-ink md:text-4xl">{service.title}</h3>
                <p className="max-w-md text-sm leading-relaxed text-ink-soft md:text-base">
                  {service.description}
                </p>
                <Link
                  href={service.link}
                  className="group/link inline-flex items-center gap-2 pt-3 text-sm text-ink transition-colors duration-300 hover:text-accent"
                >
                  <span className="link-underline">Saber más</span>
                  <ArrowRight
                    size={15}
                    strokeWidth={1.5}
                    className="transition-transform duration-500 ease-out-expo group-hover/link:translate-x-1"
                  />
                </Link>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
