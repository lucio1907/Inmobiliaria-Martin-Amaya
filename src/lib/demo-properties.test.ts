import { describe, expect, it } from 'vitest'
import {
  BARADERO_BOUNDS,
  BARADERO_STREETS,
  DEMO_PHOTOS,
  buildDemoProperties,
  type DemoProperty,
} from './demo-properties'
import { slugify } from './slug'

/** Small deterministic PRNG (mulberry32) so every run explores the same, reproducible data. */
function seededRandom(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SEEDS = [1, 7, 42, 2026]
const batches = SEEDS.map((seed) => buildDemoProperties(12, seededRandom(seed)))
const all: DemoProperty[] = batches.flat()

const PHOTOS_BY_TYPE: Record<DemoProperty['type'], string[]> = {
  Casa: [...DEMO_PHOTOS.houseExterior, ...DEMO_PHOTOS.houseInterior],
  Depto: DEMO_PHOTOS.apartment,
  Lote: DEMO_PHOTOS.land,
  Local: DEMO_PHOTOS.commercial,
}

function insideBaradero(lat: number, lon: number) {
  return (
    lat >= BARADERO_BOUNDS.south &&
    lat <= BARADERO_BOUNDS.north &&
    lon >= BARADERO_BOUNDS.west &&
    lon <= BARADERO_BOUNDS.east
  )
}

describe('buildDemoProperties', () => {
  it('builds the requested number of properties', () => {
    for (const count of [1, 5, 12]) {
      expect(buildDemoProperties(count, seededRandom(count))).toHaveLength(count)
    }
  })

  it('marks every property as demo data so it can be removed later', () => {
    for (const property of all) expect(property.demo).toBe(true)
  })

  it('places every property on a real Baradero street', () => {
    const streets = BARADERO_STREETS.map((street) => street.name)

    for (const property of all) {
      expect(property.location.city).toBe('Baradero')
      const street = streets.find((name) => property.location.address.startsWith(`${name} `))
      expect(street, property.location.address).toBeDefined()
      expect(Number(property.location.address.slice(street!.length + 1))).toBeGreaterThan(0)
    }
  })

  it('pins every property inside Baradero', () => {
    for (const property of all) {
      const [lat, lon] = property.location.coordinates!.split(',').map(Number)
      expect(insideBaradero(lat, lon), property.location.coordinates).toBe(true)
    }
  })

  it('gives every property photos that match its type', () => {
    for (const property of all) {
      expect(property.photoUrls.length).toBeGreaterThan(0)
      for (const url of property.photoUrls) expect(PHOTOS_BY_TYPE[property.type]).toContain(url)
    }
  })

  it('leads every house with an outside view', () => {
    for (const property of all.filter((p) => p.type === 'Casa')) {
      expect(DEMO_PHOTOS.houseExterior).toContain(property.photoUrls[0])
    }
  })

  it('never repeats a photo inside the same property', () => {
    for (const property of all) expect(new Set(property.photoUrls).size).toBe(property.photoUrls.length)
  })

  it('derives a unique slug from each title', () => {
    for (const batch of batches) {
      const slugs = batch.map((property) => property.slug)
      expect(new Set(slugs).size).toBe(slugs.length)
      for (const property of batch) expect(property.slug.startsWith(slugify(property.title))).toBe(true)
    }
  })

  it('keeps the measures and counts consistent', () => {
    for (const property of all) {
      const { features } = property
      expect(property.price).toBeGreaterThan(0)
      expect(features.m2_total).toBeGreaterThan(0)
      expect(features.m2_covered ?? 0).toBeLessThanOrEqual(features.m2_total)
      expect(features.bedrooms ?? 0).toBeLessThanOrEqual(features.rooms)
      expect(features.garage).toBe((features.garages ?? 0) > 0)
    }
  })

  it('describes lots as land with no rooms and with their dimensions', () => {
    const lots = all.filter((p) => p.type === 'Lote')
    expect(lots.length).toBeGreaterThan(0)

    for (const lot of lots) {
      expect(lot.features.rooms).toBe(0)
      expect(lot.features.bathrooms).toBe(0)
      const { front, depth } = lot.features.dimensions!
      expect(front * depth).toBe(lot.features.m2_total)
    }
  })

  it('includes every property type in a full batch', () => {
    for (const batch of batches) {
      expect(new Set(batch.map((p) => p.type))).toEqual(new Set(['Casa', 'Depto', 'Lote', 'Local']))
    }
  })

  it('prices sales in dollars and rentals in pesos', () => {
    for (const property of all) {
      expect(property.currency).toBe(property.operation === 'Venta' ? 'USD' : 'ARS')
    }
  })

  it('publishes every property as available', () => {
    for (const property of all) expect(property.status).toBe('available')
  })
})
