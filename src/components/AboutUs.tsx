'use client'

import { motion } from 'framer-motion'
import { Building2, Users, Star } from 'lucide-react'
import ScrollReveal, { EASE_OUT_EXPO } from './ScrollReveal'
import ImageReveal from './motion/ImageReveal'
import { getSettings } from '@/app/actions/settings'
import { useEffect, useState } from 'react'
import { SiteSettings } from '@/types/settings'

export default function AboutUs() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)

  useEffect(() => {
    getSettings().then(setSettings)
  }, [])
  return (
    <section id="nosotros" className="py-20 md:py-28">
      <div className="container-custom w-full">
        <div className="grid grid-cols-1 items-center gap-20 lg:grid-cols-12 lg:gap-16">

          <ScrollReveal className="space-y-8 lg:col-span-6">
            <span className="eyebrow block">Trayectoria Inmobiliaria</span>
            <h2 className="heading-display text-4xl md:text-5xl lg:text-6xl">
              Construyendo <br className="hidden md:block"/>
              Confianza de <br className="hidden md:block"/>
              <span className="italic text-accent">
                Generación en Generación
              </span>
            </h2>

            <p className="max-w-xl text-base leading-relaxed text-ink-soft md:text-lg">
              {settings?.about.summary || `En J. Martin Amaya Inmobiliaria, no solo vendemos propiedades; <strong className="text-white">construimos relaciones a largo plazo</strong>. Nuestro equipo de profesionales altamente cualificados (${settings?.about.professional_title || "M.P. N° 4022"}) se dedica a ofrecer un servicio premium y personalizado, guiándote en cada paso de tu inversión inmobiliaria.`}
            </p>

            <div className="grid grid-cols-1 gap-8 border-t border-line pt-8 sm:grid-cols-2">
              <div className="space-y-2">
                <Building2 size={18} strokeWidth={1.5} className="mb-4 text-accent" />
                <h4 className="text-sm font-medium text-ink md:text-base">Experiencia</h4>
                <p className="text-sm leading-relaxed text-ink-soft">Conocimiento profundo del mercado local premium.</p>
              </div>
              <div className="space-y-2">
                <Star size={18} strokeWidth={1.5} className="mb-4 text-accent" />
                <h4 className="text-sm font-medium text-ink md:text-base">Exclusividad</h4>
                <p className="text-sm leading-relaxed text-ink-soft">Acceso prioritario a las mejores de propiedades.</p>
              </div>
            </div>
          </ScrollReveal>

          <div className="relative mx-auto w-full max-w-sm md:max-w-md lg:col-span-5 lg:col-start-8 lg:max-w-full">
            <ImageReveal className="group relative aspect-square rounded-xl border border-line bg-muted md:aspect-[4/5]">
              <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center md:p-12">
                <Users
                  size={40}
                  strokeWidth={1}
                  className="mb-6 text-accent transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                />
                <h3 className="mb-3 text-balance font-display text-3xl text-ink">El Equipo Perfecto</h3>
                <p className="max-w-xs text-balance text-sm leading-relaxed text-ink-soft">Asesores dedicados permanentemente a entender y materializar tu visión inmobiliaria.</p>
              </div>
            </ImageReveal>

            {/* Floating badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.9, ease: EASE_OUT_EXPO }}
              className="card absolute -bottom-8 -left-2 max-w-[240px] p-6 sm:-left-6 md:-bottom-10 md:-left-10 md:max-w-[280px] md:p-8"
            >
              <div className="mb-2 font-display text-5xl leading-none text-ink md:text-6xl">
                {settings?.about.professional_title.replace(/[^0-9]/g, '') || "4022"}
              </div>
              <div className="eyebrow mb-2 text-accent">Matrícula Profesional</div>
              <p className="text-xs leading-relaxed text-ink-soft">Garantía de legitimidad y seguridad en cada operación.</p>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  )
}
