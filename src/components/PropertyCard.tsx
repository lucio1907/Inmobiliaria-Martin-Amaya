'use client'

import { Property } from '@/types/property'
import { CldImage } from 'next-cloudinary'
import Link from 'next/link'
import { MapPin, BedDouble, Bath, Square, ArrowRight } from 'lucide-react'
import ScrollReveal from './ScrollReveal'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export default function PropertyCard({ property }: { property: Property }) {
  const formattedPrice = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: property.currency,
    maximumFractionDigits: 0,
  }).format(property.price)

  const features = [
    { icon: BedDouble, label: `${property.features.rooms} Amb.` },
    { icon: Bath, label: `${property.features.bathrooms} Baños` },
    { icon: Square, label: `${property.features.m2_total} m²` },
  ]

  return (
    <ScrollReveal
      distance={24}
      className="group flex h-full flex-col"
    >
      <Link
        href={`/propiedades/${property.slug}`}
        className="relative block aspect-[4/3] overflow-hidden rounded-lg bg-muted"
      >
        {property.images?.[0] ? (
          <CldImage
            src={property.images[0]}
            alt={property.title}
            width={600}
            height={450}
            crop="fill"
            gravity="auto"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="eyebrow">Sin imagen</span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pr-3">
          <span className={cn(
            "rounded-full px-3 py-1 text-xs font-medium",
            property.operation === 'Venta' ? "bg-canvas/90 text-ink" : "bg-accent-soft/95 text-accent-strong"
          )}>
            {property.operation}
          </span>
          {property.featured && (
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-canvas">
              Destacada
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-grow flex-col pt-5">
        <Link href={`/propiedades/${property.slug}`} className="mb-2 block">
          <h3 className="heading-display line-clamp-2 text-2xl transition-colors duration-300 group-hover:text-accent md:text-[1.75rem]">
            {property.title}
          </h3>
        </Link>

        <div className="mb-4 flex items-center gap-1.5 text-sm text-ink-soft">
          <MapPin size={14} strokeWidth={1.5} className="shrink-0 text-ink-faint" />
          <span className="truncate">
            {property.location.address ? `${property.location.address}, ${property.location.city}` : property.location.city}
          </span>
        </div>

        <ul className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
          {features.map(({ icon: Icon, label }, i) => (
            <li key={label} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden className="h-1 w-1 rounded-full bg-line-strong" />}
              <span className="flex items-center gap-1.5">
                <Icon size={14} strokeWidth={1.5} className="shrink-0 text-ink-faint" />
                {label}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-line pt-4">
          <div className="min-w-0 flex-grow">
            <span className="eyebrow mb-1 block">Precio</span>
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="text-xs font-medium text-ink-faint">{property.currency}</span>
              <span className="font-display text-2xl tabular-nums text-ink break-all md:text-3xl">
                {new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(property.price)}
              </span>
            </div>
          </div>

          <Link
            href={`/propiedades/${property.slug}`}
            aria-label={`${property.title} — ${formattedPrice}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-canvas"
          >
            <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </ScrollReveal>
  )
}
