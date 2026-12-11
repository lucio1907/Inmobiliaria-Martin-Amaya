import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildSettings } from '@/test/factories'
import type { SiteSettings } from '@/types/settings'
import { getSettings, updateSettings } from './settings'

// Single-document stand-in for the Firestore Admin API surface used by the settings actions.
const db = vi.hoisted(() => {
  const state = {
    reads: [] as string[],
    writes: [] as string[],
    stored: undefined as object | undefined,
    readError: undefined as Error | undefined,
    set: vi.fn(),
  }

  const adminDb = {
    collection: (collection: string) => ({
      doc: (id: string) => ({
        get: async () => {
          state.reads.push(`${collection}/${id}`)
          if (state.readError) throw state.readError
          return { exists: state.stored !== undefined, data: () => state.stored }
        },
        set: (data: unknown, options: unknown) => {
          state.writes.push(`${collection}/${id}`)
          return state.set(data, options)
        },
      }),
    }),
  }

  const reset = () => {
    state.reads = []
    state.writes = []
    state.stored = undefined
    state.readError = undefined
    state.set.mockReset().mockResolvedValue(undefined)
  }

  return { state, adminDb, reset }
})

const revalidatePath = vi.hoisted(() => vi.fn())

vi.mock('@/lib/firebase-admin', () => ({ adminDb: db.adminDb }))
vi.mock('next/cache', () => ({ revalidatePath }))

/** Every leaf value of a settings object, so completeness can be checked without naming fields. */
function leaves(value: unknown): unknown[] {
  if (value && typeof value === 'object') return Object.values(value).flatMap(leaves)
  return [value]
}

/** The expected shape of SiteSettings, derived from a factory-built instance. */
function shapeOf(settings: SiteSettings) {
  return Object.fromEntries(Object.entries(settings).map(([section, fields]) => [section, Object.keys(fields).sort()]))
}

let consoleError: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  db.reset()
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('getSettings', () => {
  it('returns the settings stored in Firestore', async () => {
    const settings = buildSettings()
    db.state.stored = settings

    expect(await getSettings()).toEqual(settings)
  })

  it('falls back to complete default settings when none have been saved yet', async () => {
    const defaults = await getSettings()

    expect(shapeOf(defaults)).toEqual(shapeOf(buildSettings()))
    // Social profiles are the exception: they start empty (see the next test)
    for (const value of leaves({ ...defaults, social: {} })) {
      expect(typeof value).toBe('string')
      expect(String(value).trim()).not.toBe('')
    }
  })

  it('leaves every social profile empty by default, so no placeholder network is linked', async () => {
    const { social } = await getSettings()

    for (const value of Object.values(social)) {
      expect(value).toBe('')
    }
  })

  it('falls back to the same default settings when Firestore throws, and logs the error', async () => {
    const whenMissing = await getSettings()
    const failure = new Error('firestore unavailable')
    db.state.readError = failure

    const whenFailing = await getSettings()

    expect(whenFailing).toEqual(whenMissing)
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), failure)
  })

  it('does not fall back to defaults once settings exist', async () => {
    const defaults = await getSettings()
    const saved = buildSettings()
    db.state.stored = saved

    const result = await getSettings()

    expect(result).toEqual(saved)
    expect(result).not.toEqual(defaults)
  })
})

describe('updateSettings', () => {
  it('merges the new settings into the same document that getSettings reads', async () => {
    const settings = buildSettings()

    const result = await updateSettings(settings)
    await getSettings()

    expect(result).toEqual({ success: true })
    expect(db.state.set).toHaveBeenCalledWith(settings, { merge: true })
    expect(db.state.writes).toHaveLength(1)
    expect(db.state.writes).toEqual(db.state.reads)
  })

  it('refreshes the whole site layout so every page shows the new settings', async () => {
    await updateSettings(buildSettings())

    expect(revalidatePath).toHaveBeenCalledTimes(1)
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('reports failure without refreshing the site when the write fails', async () => {
    const failure = new Error('permission denied')
    db.state.set.mockRejectedValue(failure)

    const result = await updateSettings(buildSettings())

    expect(result).toMatchObject({ success: false, error: expect.any(String) })
    expect(revalidatePath).not.toHaveBeenCalled()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), failure)
  })
})
