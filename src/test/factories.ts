import type { Property } from '@/types/property'
import type { SiteSettings } from '@/types/settings'

/**
 * Typed builders for domain entities.
 *
 * Every call yields a distinct, valid entity (ids, titles and numbers vary with a sequence),
 * so a test can never pass by accident because it matched a value hidden in a fixture.
 * Tests override only the fields that matter for the rule they verify, and derive their
 * expectations from those inputs.
 */

let sequence = 0
const next = () => ++sequence

type PropertyOverrides = Partial<Omit<Property, 'features' | 'location'>> & {
  features?: Partial<Property['features']>
  location?: Partial<Property['location']>
}

export function buildProperty(overrides: PropertyOverrides = {}): Property {
  const n = next()
  const { features, location, ...rest } = overrides

  return {
    id: `property-${n}`,
    slug: `propiedad-${n}`,
    title: `Propiedad número ${n}`,
    description: `Descripción de la propiedad ${n}`,
    price: 50_000 + n * 1_000,
    currency: 'USD',
    operation: 'Venta',
    type: 'Casa',
    status: 'available',
    featured: false,
    images: [],
    public_ids: [],
    createdAt: new Date(Date.UTC(2024, 0, 1 + n)).toISOString(),
    ...rest,
    location: {
      city: `Ciudad ${n}`,
      address: `Calle ${n} ${100 + n}`,
      coordinates: '',
      ...location,
    },
    features: {
      m2_total: 60 + n,
      rooms: 2 + (n % 4),
      bathrooms: 1 + (n % 2),
      garage: false,
      dimensions: { front: 0, depth: 0 },
      ...features,
    },
  }
}

type SettingsOverrides = {
  [K in keyof SiteSettings]?: Partial<SiteSettings[K]>
}

export function buildSettings(overrides: SettingsOverrides = {}): SiteSettings {
  const n = next()
  return {
    whatsapp: { number: `54911${String(10_000_000 + n)}`, ...overrides.whatsapp },
    contact: {
      email: `contacto${n}@inmobiliaria.example`,
      address: `Avenida ${n} ${200 + n}`,
      office: `Oficina ${n}`,
      phone: `+54 11 ${4000 + n}-${1000 + n}`,
      schedule: `Lunes a Viernes ${8 + (n % 3)}:00 a 18:00`,
      ...overrides.contact,
    },
    social: {
      instagram: `https://instagram.com/inmobiliaria${n}`,
      facebook: `https://facebook.com/inmobiliaria${n}`,
      linkedin: `https://linkedin.com/company/inmobiliaria${n}`,
      tiktok: `https://tiktok.com/@inmobiliaria${n}`,
      ...overrides.social,
    },
    about: {
      summary: `Resumen institucional ${n}`,
      professional_title: `M.P. N° ${3000 + n}`,
      ...overrides.about,
    },
  }
}
