const EPOCH_ISO = new Date(0).toISOString()

/**
 * Serializes Firestore Timestamps, Dates and legacy strings to ISO 8601.
 * A missing or invalid date must not break a listing: it maps to the epoch so it sorts last.
 */
export function toIsoDate(value: unknown): string {
  const date =
    value && typeof (value as { toDate?: unknown }).toDate === 'function'
      ? (value as { toDate: () => Date }).toDate()
      : new Date(value as string | number | Date)
  return Number.isNaN(date.getTime()) ? EPOCH_ISO : date.toISOString()
}
