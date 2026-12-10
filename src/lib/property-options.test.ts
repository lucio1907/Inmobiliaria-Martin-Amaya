import { describe, expect, it } from 'vitest'
import {
  AMENITY_OPTIONS,
  CONDITION_OPTIONS,
  DISPOSITION_OPTIONS,
  ORIENTATION_OPTIONS,
  TERM_OPTIONS,
  garageCount,
  labelFor,
} from './property-options'
import { buildProperty } from '@/test/factories'

const OPTION_LISTS = {
  CONDITION_OPTIONS,
  DISPOSITION_OPTIONS,
  ORIENTATION_OPTIONS,
  AMENITY_OPTIONS,
  TERM_OPTIONS,
}

describe('option lists', () => {
  it.each(Object.entries(OPTION_LISTS))('%s has unique values and unique, non-empty labels', (_name, options) => {
    const values = options.map((option) => option.value)
    const labels = options.map((option) => option.label)

    expect(options.length).toBeGreaterThan(0)
    expect(new Set(values).size).toBe(values.length)
    expect(new Set(labels).size).toBe(labels.length)
    for (const label of labels) {
      expect(label.trim()).not.toBe('')
    }
  })
})

describe('labelFor', () => {
  it.each(Object.entries(OPTION_LISTS))('resolves every value of %s to its own label', (_name, options) => {
    for (const option of options) {
      expect(labelFor(options as { value: string; label: string }[], option.value)).toBe(option.label)
    }
  })

  it('returns undefined when no value is selected', () => {
    expect(labelFor(CONDITION_OPTIONS, undefined)).toBeUndefined()
  })

  it('returns undefined for a value that is not one of the options (e.g. stale data)', () => {
    const unknown = 'not-a-real-condition' as (typeof CONDITION_OPTIONS)[number]['value']
    expect(labelFor(CONDITION_OPTIONS, unknown)).toBeUndefined()
  })
})

describe('garageCount', () => {
  it('uses the explicit garage count when it was saved', () => {
    const counts = [1, 2, 3]
    for (const garages of counts) {
      const { features } = buildProperty({ features: { garages, garage: true } })
      expect(garageCount(features)).toBe(garages)
    }
  })

  it('trusts an explicit zero over the legacy flag', () => {
    const { features } = buildProperty({ features: { garages: 0, garage: true } })
    expect(garageCount(features)).toBe(0)
  })

  it('counts one garage for legacy properties saved only with garage: true', () => {
    const { features } = buildProperty({ features: { garage: true, garages: undefined } })
    expect(garageCount(features)).toBe(1)
  })

  it('counts no garages for legacy properties saved with garage: false', () => {
    const { features } = buildProperty({ features: { garage: false, garages: undefined } })
    expect(garageCount(features)).toBe(0)
  })
})
