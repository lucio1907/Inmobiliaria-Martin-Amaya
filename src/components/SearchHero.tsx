'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Home, Building2, Map, LayoutGrid, Star } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import Image from 'next/image'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'
import TextReveal from '@/components/motion/TextReveal'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Full-bleed hero photo: 16:9, 2560x1440 WebP. Keep the subject centered; text and search cover the bottom-left.
const HERO_IMAGE = '/images/hero-home.webp'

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

  // Scroll-linked depth: each layer moves at its own speed while the hero leaves the viewport
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12])
  const veilOpacity = useTransform(scrollYProgress, [0, 1], [0, 0.6])
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '-35%'])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -160])
  const searchY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const searchOpacity = useTransform(scrollYProgress, [0.2, 0.8], [1, 0])
  const depth = <T,>(style: T) => (prefersReducedMotion ? undefined : style)

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (activeType !== 'all') params.append('type', activeType)
    if (location.trim()) params.append('q', location.trim())

    const queryString = params.toString()
    router.push(`/propiedades${queryString ? `?${queryString}` : ''}`)
  }

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-[max(640px,calc(100svh-5rem))] w-full overflow-hidden bg-navy text-on-navy"
    >
      {/* Full-bleed background photo: slowest layer, drifts down and closes in on scroll */}
      <motion.div aria-hidden style={depth({ y: bgY, scale: bgScale })} className="absolute inset-0 will-change-transform">
        <motion.div
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, ease: EASE_OUT_EXPO }}
          className="absolute inset-0"
        >
          <Image
            src={HERO_IMAGE}
            alt="Propiedad de lujo moderna"
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        </motion.div>
      </motion.div>

      {/* Navy veil so the copy stays legible over any photo */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy via-navy/55 to-navy/20" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-navy/70 to-transparent" />
      {/* Deepens as the hero scrolls away */}
      <motion.div aria-hidden style={depth({ opacity: veilOpacity })} className="absolute inset-0 bg-navy opacity-0" />

      <div className="container-custom relative z-10 flex w-full flex-col justify-end pt-24 pb-10 md:pb-14">
        <motion.div
          style={depth({ y: contentY, opacity: contentOpacity })}
          className="flex items-end justify-between gap-10 will-change-transform"
        >
          <div className="max-w-3xl">
            <h1 className="heading-display mb-6 text-5xl text-on-navy md:text-7xl lg:text-[6rem]">
              <TextReveal text="El hogar que" immediate delay={0.1} className="block" />
              <TextReveal text="imaginas, hoy." immediate delay={0.25} className="block text-gold" />
            </h1>
            <motion.p
              {...riseIn(0.45)}
              className="max-w-xl text-base leading-relaxed text-on-navy-soft md:text-lg"
            >
              Descubre nuestra selección exclusiva de propiedades diseñadas para elevar tu estilo de vida.
            </motion.p>

            <motion.div {...riseIn(0.6)} className="mt-8 flex items-center gap-10">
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

          {/* Service card, over the photo on large screens: fastest layer */}
          <motion.div style={depth({ y: cardY })} className="hidden shrink-0 lg:block">
            <motion.div {...riseIn(1)} className="card p-5 text-ink">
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
          </motion.div>
        </motion.div>

        {/* Search bar docked at the base of the hero */}
        <motion.div style={depth({ y: searchY, opacity: searchOpacity })} className="mt-10 will-change-transform">
          <motion.div
            {...riseIn(0.75)}
            className="flex w-full flex-col gap-2 rounded-xl bg-surface p-2 text-ink lg:flex-row lg:items-center"
          >
            <div className="flex flex-wrap items-center gap-1 lg:flex-nowrap">
              {PROPERTY_TYPES.map((type) => {
                const Icon = type.icon
                return (
                  <button
                    key={type.id}
                    type="button"
                    aria-pressed={activeType === type.id}
                    onClick={() => setActiveType(type.id)}
                    className={cn(
                      "flex min-w-[70px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 py-2.5 text-sm transition-colors duration-300 lg:flex-none lg:px-4",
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

            <div aria-hidden className="hidden h-8 w-px bg-line lg:block" />

            <div className="flex flex-grow flex-col items-stretch gap-2 border-t border-line pt-2 sm:flex-row sm:items-center lg:border-t-0 lg:pt-0">
              <div className="flex flex-grow items-center rounded-full px-4 ring-accent transition-[background-color,box-shadow] duration-300 focus-within:bg-muted focus-within:ring-1">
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
        </motion.div>
      </div>
    </section>
  )
}
