import { describe, expect, it } from 'vitest'
import { toIsoDate } from './dates'

describe('toIsoDate', () => {
  const instant = new Date(Date.UTC(2025, 4, 17, 13, 45, 0))

  it('serializes Firestore-like timestamps, Date objects, ISO strings and epoch millis to the same instant', () => {
    const shapes = [{ toDate: () => instant }, instant, instant.toISOString(), instant.getTime()]
    for (const shape of shapes) {
      expect(toIsoDate(shape)).toBe(instant.toISOString())
    }
  })

  it('maps missing or invalid dates to a date older than any real one, so they sort last', () => {
    for (const invalid of [undefined, null, '', 'not a date', { toDate: () => new Date('nope') }]) {
      const iso = toIsoDate(invalid)
      expect(Date.parse(iso)).not.toBeNaN()
      expect(Date.parse(iso)).toBeLessThan(instant.getTime())
    }
  })
})
