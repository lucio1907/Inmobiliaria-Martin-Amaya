import type { Property, PropertyAmenity, PropertyCondition, PropertyTerm } from '@/types/property'
import { slugify } from './slug.ts'

/**
 * Demo listings for trying the site with realistic data.
 *
 * Used only by `scripts/seed-demo-properties.ts`, which uploads the photos and stores the
 * properties flagged with `demo: true`, and by `scripts/remove-demo-properties.ts`, which
 * deletes every flagged property and its photos.
 */

/** Firestore field that flags demo listings. */
export const DEMO_FLAG = 'demo'
/** Cloudinary tag and folder for demo photos. */
export const DEMO_TAG = 'demo-seed'
export const DEMO_FOLDER = 'demo-properties'

/** Baradero streets, each with a point on it (OpenStreetMap, checked through Nominatim). */
export const BARADERO_STREETS = [
  { name: 'Mitre', lat: -33.80453, lon: -59.51195 },
  { name: 'Anchorena', lat: -33.80864, lon: -59.50275 },
  { name: 'Belgrano', lat: -33.82377, lon: -59.51486 },
  { name: 'Rivadavia', lat: -33.81307, lon: -59.51755 },
  { name: 'Sarmiento', lat: -33.81539, lon: -59.51941 },
  { name: 'Perito Moreno', lat: -33.82368, lon: -59.51117 },
  { name: 'Lavalle', lat: -33.80484, lon: -59.51404 },
  { name: 'Almirante Brown', lat: -33.79654, lon: -59.50333 },
  { name: 'Santa María de Oro', lat: -33.80795, lon: -59.50132 },
  { name: 'Gallo', lat: -33.81319, lon: -59.50549 },
  { name: 'Pueyrredón', lat: -33.80064, lon: -59.51237 },
  { name: 'Urquiza', lat: -33.80236, lon: -59.49927 },
  { name: 'Dorrego', lat: -33.80712, lon: -59.51273 },
  { name: 'Saavedra', lat: -33.82028, lon: -59.51014 },
  { name: 'Paso', lat: -33.8041, lon: -59.50167 },
  { name: 'Chacabuco', lat: -33.80438, lon: -59.51952 },
] as const

/** Urban area of Baradero; every demo pin falls inside it. */
export const BARADERO_BOUNDS = { south: -33.83, north: -33.79, west: -59.53, east: -59.49 }

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=80`

/** Free Unsplash photos, grouped by what they show. */
export const DEMO_PHOTOS = {
  houseExterior: [
    '1600596542815-ffad4c1539a9', '1600585154340-be6161a56a0c', '1564013799919-ab600027ffc6',
    '1568605114967-8130f3a36994', '1512917774080-9991f1c4c750', '1570129477492-45c003edd2be',
    '1580587771525-78b9dba3b914', '1600566753190-17f0baa2a6c3', '1558036117-15d82a90b9b1',
    '1416331108676-a22ccb276e35', '1449844908441-8829872d2607', '1430285561322-7808604715df',
    '1605276374104-dee2a0ed3cd6', '1613490493576-7fde63acd811', '1600047509807-ba8f99d2cdde',
    '1625602812206-5ec545ca1231', '1523217582562-09d0def993a6',
  ].map(unsplash),
  houseInterior: [
    '1600607687939-ce8a6c25118c', '1560448204-e02f11c3d0e2', '1484154218962-a197022b5858',
    '1505691938895-1758d7feb511', '1595526114035-0d45ed16cfbf',
  ].map(unsplash),
  apartment: [
    '1502672260266-1c1ef2d93688', '1522708323590-d24dbb6b0267', '1493809842364-78817add7ffb',
    '1586023492125-27b2c045efd7', '1531835551805-16d864c8d311', '1484154218962-a197022b5858',
    '1595526114035-0d45ed16cfbf',
  ].map(unsplash),
  land: ['1500382017468-9049fed747ef', '1500076656116-558758c991c1'].map(unsplash),
  commercial: [
    '1441986300917-64674bd600d8', '1497366216548-37526070297c', '1497366811353-6870744d04b2',
    '1567401893414-76b7b1e5a7a5', '1441984904996-e0b6ba687e04', '1555396273-367ea4eb4db5',
  ].map(unsplash),
}

export type DemoProperty = Omit<Property, 'id' | 'createdAt' | 'images' | 'public_ids'> & {
  demo: true
  /** Source photos; the seed script uploads them and stores the Cloudinary URLs. */
  photoUrls: string[]
}

type Random = () => number

// Every full batch cycles through all types, houses being the most common listing
const TYPE_CYCLE: DemoProperty['type'][] = ['Casa', 'Depto', 'Casa', 'Lote', 'Local', 'Casa', 'Depto']

const HOUSE_AMENITIES: PropertyAmenity[] = [
  'pileta', 'parrilla', 'quincho', 'jardin', 'patio', 'lavadero', 'calefaccion', 'aire-acondicionado', 'mascotas',
]
const APARTMENT_AMENITIES: PropertyAmenity[] = [
  'balcon', 'terraza', 'lavadero', 'baulera', 'calefaccion', 'aire-acondicionado', 'ascensor', 'sum', 'seguridad',
]
const CONDITIONS: PropertyCondition[] = ['a-estrenar', 'excelente', 'muy-bueno', 'bueno']
const TERMS: PropertyTerm[] = ['apto-credito', 'apto-profesional', 'acepta-permuta', 'financiacion']

function pick<T>(random: Random, items: readonly T[]): T {
  return items[Math.floor(random() * items.length)]
}

function between(random: Random, min: number, max: number, step = 1) {
  return min + Math.floor(random() * (Math.floor((max - min) / step) + 1)) * step
}

/** Up to `count` distinct items, in random order. */
function sample<T>(random: Random, items: readonly T[], count: number): T[] {
  const pool = [...items]
  const result: T[] = []
  while (result.length < count && pool.length > 0) {
    result.push(pool.splice(Math.floor(random() * pool.length), 1)[0])
  }
  return result
}

function location(random: Random) {
  const street = pick(random, BARADERO_STREETS)
  // Spread pins a block or two around the street's point, kept inside town
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
  const lat = clamp(street.lat + (random() - 0.5) * 0.003, BARADERO_BOUNDS.south, BARADERO_BOUNDS.north)
  const lon = clamp(street.lon + (random() - 0.5) * 0.003, BARADERO_BOUNDS.west, BARADERO_BOUNDS.east)
  return {
    city: 'Baradero',
    address: `${street.name} ${between(random, 100, 2400, 10)}`,
    coordinates: `${lat.toFixed(5)}, ${lon.toFixed(5)}`,
  }
}

type Listing = Omit<DemoProperty, 'slug' | 'demo' | 'status' | 'featured' | 'location'>

function house(random: Random): Listing {
  const bedrooms = between(random, 2, 4)
  const m2_covered = between(random, 90, 260, 5)
  const m2_land = between(random, 250, 900, 10)
  const garages = between(random, 0, 2)
  const amenities = sample(random, HOUSE_AMENITIES, between(random, 2, 5))
  const operation = random() < 0.7 ? 'Venta' : 'Alquiler'
  const highlight = amenities.includes('pileta') ? 'con pileta' : amenities.includes('quincho') ? 'con quincho' : 'con jardín'
  return {
    title: `Casa de ${bedrooms} dormitorios ${highlight}`,
    description: `Casa de ${m2_covered} m² cubiertos sobre un lote de ${m2_land} m², con ${bedrooms} dormitorios, living comedor y cocina integrada. Barrio tranquilo, a pocas cuadras del centro de Baradero.`,
    price: operation === 'Venta' ? between(random, 75_000, 280_000, 5_000) : between(random, 450_000, 1_200_000, 50_000),
    currency: operation === 'Venta' ? 'USD' : 'ARS',
    operation,
    type: 'Casa',
    features: {
      m2_total: m2_land,
      m2_covered,
      m2_land,
      rooms: bedrooms + 2,
      bedrooms,
      bathrooms: between(random, 1, 3),
      garage: garages > 0,
      garages,
      age: between(random, 0, 40),
      condition: pick(random, CONDITIONS),
    },
    amenities,
    terms: sample(random, TERMS, between(random, 0, 2)),
    photoUrls: [
      pick(random, DEMO_PHOTOS.houseExterior),
      ...sample(random, DEMO_PHOTOS.houseInterior, between(random, 2, 3)),
    ],
  }
}

function apartment(random: Random): Listing {
  const bedrooms = between(random, 1, 3)
  const m2_covered = between(random, 40, 110, 2)
  const m2_semicovered = between(random, 0, 12)
  const operation = random() < 0.6 ? 'Alquiler' : 'Venta'
  return {
    title: bedrooms === 1 ? 'Departamento de 1 dormitorio' : `Departamento de ${bedrooms} dormitorios`,
    description: `Departamento luminoso de ${m2_covered} m² cubiertos, a metros de la plaza principal. Cocina separada, ${bedrooms === 1 ? 'un dormitorio' : `${bedrooms} dormitorios`} y excelente ventilación.`,
    price: operation === 'Venta' ? between(random, 45_000, 130_000, 2_500) : between(random, 280_000, 650_000, 10_000),
    currency: operation === 'Venta' ? 'USD' : 'ARS',
    operation,
    type: 'Depto',
    features: {
      m2_total: m2_covered + m2_semicovered,
      m2_covered,
      m2_semicovered,
      rooms: bedrooms + 1,
      bedrooms,
      bathrooms: between(random, 1, 2),
      garage: false,
      garages: 0,
      age: between(random, 0, 30),
      condition: pick(random, CONDITIONS),
      floor: String(between(random, 1, 6)),
      disposition: pick(random, ['frente', 'contrafrente', 'lateral'] as const),
      orientation: pick(random, ['N', 'NE', 'E', 'O', 'NO'] as const),
    },
    expenses: between(random, 25_000, 90_000, 5_000),
    amenities: sample(random, APARTMENT_AMENITIES, between(random, 1, 4)),
    terms: sample(random, TERMS, between(random, 0, 2)),
    photoUrls: sample(random, DEMO_PHOTOS.apartment, 3),
  }
}

function lot(random: Random): Listing {
  const front = between(random, 10, 20)
  const depth = between(random, 25, 50)
  const m2 = front * depth
  return {
    title: `Lote de ${m2} m²`,
    description: `Lote de ${front} x ${depth} m, ideal para construir. Servicios de luz y agua en la cuadra, calle consolidada.`,
    price: between(random, 12_000, 60_000, 1_000),
    currency: 'USD',
    operation: 'Venta',
    type: 'Lote',
    features: {
      m2_total: m2,
      m2_land: m2,
      rooms: 0,
      bathrooms: 0,
      garage: false,
      garages: 0,
      dimensions: { front, depth },
    },
    terms: sample(random, ['acepta-permuta', 'financiacion'] as const, between(random, 0, 1)),
    photoUrls: sample(random, DEMO_PHOTOS.land, between(random, 1, 2)),
  }
}

function shop(random: Random): Listing {
  const m2 = between(random, 30, 160, 5)
  const operation = random() < 0.65 ? 'Alquiler' : 'Venta'
  return {
    title: `Local comercial de ${m2} m²`,
    description: `Local de ${m2} m² con vidriera a la calle, baño y depósito. Zona de mucho movimiento comercial.`,
    price: operation === 'Venta' ? between(random, 60_000, 180_000, 5_000) : between(random, 350_000, 900_000, 25_000),
    currency: operation === 'Venta' ? 'USD' : 'ARS',
    operation,
    type: 'Local',
    features: {
      m2_total: m2,
      m2_covered: m2,
      rooms: 1,
      bathrooms: 1,
      garage: false,
      garages: 0,
      condition: pick(random, CONDITIONS),
    },
    amenities: sample(random, ['aire-acondicionado', 'seguridad', 'calefaccion'] as const, between(random, 0, 2)),
    terms: sample(random, ['apto-profesional', 'acepta-permuta'] as const, between(random, 0, 1)),
    photoUrls: sample(random, DEMO_PHOTOS.commercial, between(random, 2, 3)),
  }
}

const BUILDERS: Record<DemoProperty['type'], (random: Random) => Listing> = {
  Casa: house,
  Depto: apartment,
  Lote: lot,
  Local: shop,
}

/**
 * Builds `count` demo listings across every property type, located on Baradero streets.
 * Pass a seeded `random` for reproducible data.
 */
export function buildDemoProperties(count: number, random: Random = Math.random): DemoProperty[] {
  const slugs = new Set<string>()

  return Array.from({ length: count }, (_, index) => {
    const listing = BUILDERS[TYPE_CYCLE[index % TYPE_CYCLE.length]](random)

    // A short suffix keeps slugs unique among demo listings and away from real ones
    let slug: string
    do {
      slug = `${slugify(listing.title)}-${between(random, 1000, 9999)}`
    } while (slugs.has(slug))
    slugs.add(slug)

    return {
      ...listing,
      slug,
      location: location(random),
      status: 'available',
      featured: index < 3,
      demo: true,
    }
  })
}
