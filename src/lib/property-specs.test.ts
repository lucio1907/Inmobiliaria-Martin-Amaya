import { describe, expect, it } from 'vitest'
import { buildPropertySpecs, selectedAmenities, selectedTerms } from './property-specs'
import {
  AMENITY_OPTIONS,
  CONDITION_OPTIONS,
  DISPOSITION_OPTIONS,
  ORIENTATION_OPTIONS,
  TERM_OPTIONS,
} from './property-options'
import { buildProperty } from '@/test/factories'
import type { Property, PropertyAmenity, PropertyTerm } from '@/types/property'

const labelsOf = (property: Property) => buildPropertySpecs(property).map((spec) => spec.label)
const valueOf = (property: Property, label: string) =>
  buildPropertySpecs(property).find((spec) => spec.label === label)?.value

// Every optional detail filled in, so visibility rules can be checked per property type.
const fullFeatures: Partial<Property['features']> = {
  m2_covered: 85,
  m2_semicovered: 12,
  m2_land: 300,
  bedrooms: 3,
  garages: 2,
  garage: true,
  age: 15,
  condition: CONDITION_OPTIONS[2].value,
  floor: '7',
  disposition: DISPOSITION_OPTIONS[1].value,
  orientation: ORIENTATION_OPTIONS[3].value,
  dimensions: { front: 10, depth: 30 },
}

describe('buildPropertySpecs', () => {
  it('always lists the total surface first, in square meters', () => {
    for (const type of ['Casa', 'Depto', 'Lote', 'Local'] as const) {
      const property = buildProperty({ type })
      const [first] = buildPropertySpecs(property)
      expect(first.label).toBe('Superficie')
      expect(first.value).toBe(`${property.features.m2_total} m²`)
    }
  })

  it('shows a lot only its surface and its front and depth dimensions', () => {
    const property = buildProperty({ type: 'Lote', expenses: 5000, features: fullFeatures })

    expect(labelsOf(property)).toEqual(['Superficie', 'Frente', 'Fondo'])
    expect(valueOf(property, 'Frente')).toBe(`${fullFeatures.dimensions!.front} m`)
    expect(valueOf(property, 'Fondo')).toBe(`${fullFeatures.dimensions!.depth} m`)
  })

  it('omits lot dimensions that were not filled in', () => {
    const withoutDimensions = buildProperty({ type: 'Lote', features: { dimensions: undefined } })
    const withZeroDepth = buildProperty({ type: 'Lote', features: { dimensions: { front: 12, depth: 0 } } })

    expect(labelsOf(withoutDimensions)).toEqual(['Superficie'])
    expect(labelsOf(withZeroDepth)).toEqual(['Superficie', 'Frente'])
  })

  it('shows apartment-only details for a Depto, in display order, and never the land surface', () => {
    const property = buildProperty({ type: 'Depto', expenses: 45000, features: fullFeatures })

    expect(labelsOf(property)).toEqual([
      'Superficie',
      'Sup. cubierta',
      'Sup. semicubierta',
      'Ambientes',
      'Dormitorios',
      'Baños',
      'Cocheras',
      'Antigüedad',
      'Estado',
      'Expensas',
      'Piso',
      'Disposición',
      'Orientación',
    ])
  })

  it('shows the land surface for a house but none of the apartment-only details', () => {
    const property = buildProperty({ type: 'Casa', features: fullFeatures })
    const labels = labelsOf(property)

    expect(labels).toContain('Terreno')
    expect(valueOf(property, 'Terreno')).toBe(`${fullFeatures.m2_land} m²`)
    for (const apartmentOnly of ['Piso', 'Disposición', 'Orientación', 'Frente', 'Fondo']) {
      expect(labels).not.toContain(apartmentOnly)
    }
  })

  it('skips optional details that were left empty', () => {
    const property = buildProperty({
      type: 'Depto',
      expenses: undefined,
      features: {
        m2_covered: undefined,
        m2_semicovered: 0,
        bedrooms: undefined,
        age: undefined,
        condition: undefined,
        floor: '',
        disposition: undefined,
        orientation: undefined,
      },
    })

    expect(labelsOf(property)).toEqual(['Superficie', 'Ambientes', 'Baños', 'Cocheras'])
  })

  it('shows rooms, bathrooms and covered surface from the property data', () => {
    const property = buildProperty({ type: 'Casa', features: fullFeatures })

    expect(valueOf(property, 'Ambientes')).toBe(property.features.rooms)
    expect(valueOf(property, 'Baños')).toBe(property.features.bathrooms)
    expect(valueOf(property, 'Sup. cubierta')).toBe(`${fullFeatures.m2_covered} m²`)
    expect(valueOf(property, 'Sup. semicubierta')).toBe(`${fullFeatures.m2_semicovered} m²`)
  })

  it('shows the garage count, or "No" when there are none', () => {
    const withGarages = buildProperty({ features: { garages: 3, garage: true } })
    const withoutGarages = buildProperty({ features: { garages: 0, garage: false } })

    expect(valueOf(withGarages, 'Cocheras')).toBe(3)
    expect(valueOf(withoutGarages, 'Cocheras')).toBe('No')
  })

  it('shows one garage for legacy properties saved only with the garage flag', () => {
    const legacy = buildProperty({ features: { garage: true, garages: undefined } })
    expect(valueOf(legacy, 'Cocheras')).toBe(1)
  })

  it('describes the building age as brand new, one year, or a plural number of years', () => {
    expect(valueOf(buildProperty({ features: { age: 0 } }), 'Antigüedad')).toBe('A estrenar')
    expect(valueOf(buildProperty({ features: { age: 1 } }), 'Antigüedad')).toBe('1 año')
    expect(valueOf(buildProperty({ features: { age: 27 } }), 'Antigüedad')).toBe('27 años')
  })

  it('shows option labels, not stored values, for condition, disposition and orientation', () => {
    const property = buildProperty({ type: 'Depto', features: fullFeatures })

    expect(valueOf(property, 'Estado')).toBe(CONDITION_OPTIONS.find((o) => o.value === fullFeatures.condition)!.label)
    expect(valueOf(property, 'Disposición')).toBe(
      DISPOSITION_OPTIONS.find((o) => o.value === fullFeatures.disposition)!.label,
    )
    expect(valueOf(property, 'Orientación')).toBe(
      ORIENTATION_OPTIONS.find((o) => o.value === fullFeatures.orientation)!.label,
    )
  })

  it('formats monthly expenses as pesos with Argentine thousands separators', () => {
    const property = buildProperty({ type: 'Depto', expenses: 1_234_567 })
    expect(valueOf(property, 'Expensas')).toBe('$ 1.234.567')
  })

  it('returns only icon, label and value for each spec', () => {
    const property = buildProperty({ type: 'Depto', expenses: 10, features: fullFeatures })
    for (const spec of buildPropertySpecs(property)) {
      expect(Object.keys(spec).sort()).toEqual(['icon', 'label', 'value'])
      expect(spec.icon).toBeDefined()
    }
  })
})

describe('selectedAmenities', () => {
  it('lists the chosen amenities in the canonical option order, whatever order they were saved in', () => {
    const chosen: PropertyAmenity[] = [AMENITY_OPTIONS[5].value, AMENITY_OPTIONS[0].value, AMENITY_OPTIONS[11].value]
    const property = buildProperty({ type: 'Casa', amenities: chosen })

    const expected = AMENITY_OPTIONS.filter((option) => chosen.includes(option.value))
    expect(selectedAmenities(property)).toEqual(expected)
  })

  it('never lists amenities for a lot', () => {
    const property = buildProperty({ type: 'Lote', amenities: AMENITY_OPTIONS.map((option) => option.value) })
    expect(selectedAmenities(property)).toEqual([])
  })

  it('returns an empty list when the property has no amenities saved', () => {
    expect(selectedAmenities(buildProperty({ amenities: undefined }))).toEqual([])
    expect(selectedAmenities(buildProperty({ amenities: [] }))).toEqual([])
  })

  it('ignores stored values that are no longer amenity options', () => {
    const stale = 'helipuerto' as PropertyAmenity
    const property = buildProperty({ type: 'Depto', amenities: [stale, AMENITY_OPTIONS[3].value] })
    expect(selectedAmenities(property)).toEqual([AMENITY_OPTIONS[3]])
  })
})

describe('selectedTerms', () => {
  it('lists the chosen commercial terms in the canonical option order', () => {
    const chosen: PropertyTerm[] = [TERM_OPTIONS[3].value, TERM_OPTIONS[0].value]
    const property = buildProperty({ terms: chosen })

    expect(selectedTerms(property)).toEqual(TERM_OPTIONS.filter((option) => chosen.includes(option.value)))
  })

  it('lists commercial terms for lots too', () => {
    const chosen: PropertyTerm[] = [TERM_OPTIONS[1].value]
    expect(selectedTerms(buildProperty({ type: 'Lote', terms: chosen }))).toEqual([TERM_OPTIONS[1]])
  })

  it('returns an empty list when the property has no terms saved', () => {
    expect(selectedTerms(buildProperty({ terms: undefined }))).toEqual([])
  })
})
