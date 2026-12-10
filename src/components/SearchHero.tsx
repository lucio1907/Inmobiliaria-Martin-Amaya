'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Home, Building2, Map, LayoutGrid, Star } from 'lucide-react'
import { motion } from 'framer-motion'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import Image from 'next/image'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'
import TextReveal from '@/components/motion/TextReveal'
import ImageReveal from '@/components/motion/ImageReveal'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const PROPERTY_TYPES = [
  { id: 'all', label: 'Todo', icon: LayoutGrid },
  { id: 'Casa', label: 'Casas', icon: Home },
  { id: 'Depto', label: 'Deptos', icon: Building2 },
  { id: 'Lote', label: 'Lotes', icon: Map },
]

/** Shared fade-rise entrance for hero elements, staggered by delay. */
function riseIn(delay: number) {
  return {
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE_OUT_EXPO },
  }
}

export default function SearchHero() {
  const [activeType, setActiveType] = useState('all')
  const [location, setLocation] = useState('')
  const router = useRouter()

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (activeType !== 'all') params.append('type', activeType)
    if (location.trim()) params.append('q', location.trim())

    const queryString = params.toString()
    router.push(`/propiedades${queryString ? `?${queryString}` : ''}`)
  }

  return (
    <section id="home" className="relative w-full bg-navy text-on-navy">
      <div className="container-custom grid grid-cols-1 items-center gap-16 py-16 md:py-24 lg:grid-cols-12 lg:gap-16 lg:pt-24 lg:pb-32">

        {/* Left column: copy and search */}
        <div className="flex flex-col gap-10 lg:col-span-7">
          <div>
            <motion.div {...riseIn(0)} className="eyebrow mb-6 inline-flex items-center gap-3 text-gold md:mb-8">
              <span className="h-px w-8 bg-gold" />
              Agencia Inmobiliaria Premium
            </motion.div>
            <h1 className="heading-display mb-6 text-5xl text-on-navy md:text-7xl lg:text-[5.5rem]">
              <TextReveal text="El hogar que" immediate delay={0.1} className="block" />
              <TextReveal text="imaginas, hoy." immediate delay={0.25} className="block italic text-gold" />
            </h1>
            <motion.p
              {...riseIn(0.45)}
              className="max-w-xl text-base leading-relaxed text-on-navy-soft md:text-lg"
            >
              Descubre nuestra selección exclusiva de propiedades diseñadas para elevar tu estilo de vida.
            </motion.p>
          </div>

          <motion.div {...riseIn(0.55)} className="flex w-full max-w-2xl flex-col gap-2 rounded-xl bg-surface p-2 text-ink">
            <div className="flex flex-wrap items-center gap-1">
              {PROPERTY_TYPES.map((type) => {
                const Icon = type.icon
                return (
                  <button
                    key={type.id}
                    type="button"
                    aria-pressed={activeType === type.id}
                    onClick={() => setActiveType(type.id)}
                    className={cn(
                      "flex min-w-[70px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 py-2.5 text-sm transition-colors duration-300",
                      activeType === type.id
                        ? "bg-ink text-canvas"
                        : "text-ink-soft hover:bg-muted hover:text-ink"
                    )}
                  >
                    <Icon size={15} strokeWidth={1.5} />
                    <span>{type.label}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-col items-stretch gap-2 border-t border-line pt-2 sm:flex-row sm:items-center">
              <div className="flex flex-grow items-center rounded-full px-4 transition-colors duration-300 focus-within:bg-muted">
                <Search className="mr-3 shrink-0 text-ink-faint" size={16} strokeWidth={1.5} />
                <input
                  type="text"
                  aria-label="¿Qué ubicación buscas?"
                  placeholder="¿Qué ubicación buscas?"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full border-none bg-transparent py-3 text-sm text-ink placeholder:text-ink-faint focus:outline-none md:text-base"
                />
              </div>
              <button
                type="button"
                onClick={handleSearch}
                className="btn-gold w-full shrink-0 sm:w-auto"
              >
                Buscar
              </button>
            </div>
          </motion.div>

          <motion.div
            {...riseIn(0.7)}
            className="flex items-center gap-10 border-t border-navy-line pt-8"
          >
            <div>
              <p className="font-display text-4xl text-gold lg:text-5xl">+500</p>
              <p className="mt-1 text-xs text-on-navy-soft">Propiedades</p>
            </div>
            <div className="h-10 w-px bg-navy-line" />
            <div>
              <p className="font-display text-4xl text-gold lg:text-5xl">+10k</p>
              <p className="mt-1 text-xs text-on-navy-soft">Clientes Felices</p>
            </div>
          </motion.div>
        </div>

        {/* Right column: image */}
        <div className="group relative mx-auto hidden w-full max-w-[420px] lg:col-span-5 lg:block xl:max-w-[480px]">
          <ImageReveal immediate delay={0.2} className="relative aspect-[4/5] rounded-xl bg-navy-soft">
            <div className="relative h-full w-full">
              <Image
                src="/images/hero-home.png"
                alt="Propiedad de lujo moderna"
                fill
                sizes="(min-width: 1280px) 480px, 420px"
                className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                priority
              />
            </div>
          </ImageReveal>

          {/* Decorative floating card */}
          <motion.div
            {...riseIn(1.1)}
            className="card absolute text-ink -bottom-6 -left-6 p-5 xl:-bottom-8 xl:-left-8"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft">
                <Home className="text-accent" size={18} strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-sm font-medium text-ink">Excelente Servicio</p>
                <div className="mt-1 flex gap-0.5 text-accent">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={11} strokeWidth={1.5} className="fill-accent" />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  )
}
