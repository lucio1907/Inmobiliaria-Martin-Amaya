import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildProperty } from '@/test/factories'
import type { Property } from '@/types/property'
import { createProperty, deleteProperty, getProperties, getPropertyBySlug, updateProperty } from './properties'

type StoredCreatedAt = { toDate: () => Date } | Date | string
type StoredDoc = { id: string; data: Record<string, unknown> }
type Constraint = [field: string, op: string, value: unknown]

// Minimal in-memory stand-in for the Firestore Admin API surface used by the actions.
// It records the query contract (where/limit) but does not evaluate it: Firestore owns filtering.
const db = vi.hoisted(() => {
  const state = {
    collections: [] as string[],
    constraints: [] as [string, string, unknown][],
    limit: undefined as number | undefined,
    queryResult: [] as { id: string; data: Record<string, unknown> }[],
    queryError: undefined as Error | undefined,
    docs: new Map<string, Record<string, unknown>>(),
    events: [] as string[],
    add: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  }

  const toSnapshot = (docs: typeof state.queryResult) => ({
    empty: docs.length === 0,
    docs: docs.map((doc) => ({ id: doc.id, data: () => doc.data })),
  })

  const query = {
    where(field: string, op: string, value: unknown) {
      state.constraints.push([field, op, value])
      return query
    },
    limit(count: number) {
      state.limit = count
      return query
    },
    async get() {
      if (state.queryError) throw state.queryError
      return toSnapshot(state.queryResult)
    },
  }

  const adminDb = {
    collection(name: string) {
      state.collections.push(name)
      return {
        ...query,
        add: (data: Record<string, unknown>) => state.add(data),
        doc: (id: string) => ({
          get: async () => ({ exists: state.docs.has(id), data: () => state.docs.get(id) }),
          update: (data: Record<string, unknown>) => state.update(id, data),
          delete: () => {
            state.events.push(`firestore:delete:${id}`)
            return state.remove(id)
          },
        }),
      }
    },
  }

  const reset = () => {
    state.collections = []
    state.constraints = []
    state.limit = undefined
    state.queryResult = []
    state.queryError = undefined
    state.docs = new Map()
    state.events = []
    state.add.mockReset()
    state.update.mockReset().mockResolvedValue(undefined)
    state.remove.mockReset().mockResolvedValue(undefined)
  }

  return { state, adminDb, reset }
})

const revalidatePath = vi.hoisted(() => vi.fn())
const deleteCloudinaryImage = vi.hoisted(() => vi.fn())

vi.mock('@/lib/firebase-admin', () => ({ adminDb: db.adminDb }))
vi.mock('next/cache', () => ({ revalidatePath }))
vi.mock('./cloudinary', () => ({ deleteCloudinaryImage }))


/** Stores a property the way Firestore returns it: no `id` field, createdAt in the given shape. */
function stored(property: Property, createdAt: StoredCreatedAt = timestamp(property.createdAt)): StoredDoc {
  const { id, ...data } = property
  return { id, data: { ...data, createdAt } }
}

function without<T extends object, K extends keyof T>(source: T, ...keys: K[]): Omit<T, K> {
  const copy = { ...source }
  for (const key of keys) delete copy[key]
  return copy
}

function timestamp(iso: string) {
  return { toDate: () => new Date(iso) }
}

const ids = (properties: { id: string }[]) => properties.map((property) => property.id)
const newestFirst = (properties: Property[]) =>
  ids([...properties].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)))

let consoleError: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  db.reset()
  deleteCloudinaryImage.mockReset().mockImplementation(async (publicId: string) => {
    db.state.events.push(`cloudinary:destroy:${publicId}`)
    return { success: true }
  })
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.useRealTimers()
})

describe('getProperties', () => {
  it('reads the properties collection without constraints when no filters are given', async () => {
    await getProperties()

    expect(db.state.collections).toEqual(['properties'])
    expect(db.state.constraints).toEqual([])
  })

  it('does not constrain type or operation when "all" is selected', async () => {
    await getProperties({ type: 'all', operation: 'all' })
    expect(db.state.constraints).toEqual([])
  })

  it('sends equality constraints for the selected type and operation', async () => {
    const { type, operation } = buildProperty({ type: 'Depto', operation: 'Alquiler' })

    await getProperties({ type, operation })

    expect(db.state.constraints).toEqual<Constraint[]>([
      ['type', '==', type],
      ['operation', '==', operation],
    ])
  })

  it('only constrains to featured properties when featured is requested', async () => {
    await getProperties({ featured: false })
    expect(db.state.constraints).toEqual([])

    await getProperties({ featured: true })
    expect(db.state.constraints).toEqual<Constraint[]>([['featured', '==', true]])
  })

  it('sends an inclusive price range when min and max prices are given', async () => {
    const [cheap, expensive] = [buildProperty(), buildProperty()].map((p) => p.price).sort((a, b) => a - b)

    await getProperties({ minPrice: cheap, maxPrice: expensive })

    expect(db.state.constraints).toEqual<Constraint[]>([
      ['price', '>=', cheap],
      ['price', '<=', expensive],
    ])
  })

  it('sends a city prefix range for the legacy location filter', async () => {
    const { city } = buildProperty().location

    await getProperties({ location: city })

    const cityConstraints = db.state.constraints.filter(([field]) => field === 'location.city')
    expect(cityConstraints).toHaveLength(2)
    const [[, lowerOp, lower], [, upperOp, upper]] = cityConstraints
    expect([lowerOp, lower]).toEqual(['>=', city])
    expect(upperOp).toBe('<=')
    // The upper bound must sort after every string that starts with the city.
    expect(String(upper).startsWith(city)).toBe(true)
    expect(`${city} norte` < String(upper)).toBe(true)
  })

  it('returns newest properties first regardless of the order Firestore returns them', async () => {
    const properties = [
      buildProperty({ createdAt: '2024-03-10T12:00:00.000Z' }),
      buildProperty({ createdAt: '2025-01-02T08:30:00.000Z' }),
      buildProperty({ createdAt: '2023-11-20T00:00:00.000Z' }),
      buildProperty({ createdAt: '2024-12-31T23:59:59.000Z' }),
    ]
    db.state.queryResult = properties.map((property) => stored(property))

    const result = await getProperties()

    expect(ids(result)).toEqual(newestFirst(properties))
  })

  it('serializes createdAt to an ISO string from Firestore timestamps, Date objects and legacy strings', async () => {
    const fromTimestamp = buildProperty()
    const fromDate = buildProperty()
    const fromString = buildProperty()
    db.state.queryResult = [
      stored(fromTimestamp, timestamp(fromTimestamp.createdAt)),
      stored(fromDate, new Date(fromDate.createdAt)),
      stored(fromString, fromString.createdAt),
    ]

    const result = await getProperties()

    const createdAtById = Object.fromEntries(result.map((property) => [property.id, property.createdAt]))
    expect(createdAtById).toEqual({
      [fromTimestamp.id]: fromTimestamp.createdAt,
      [fromDate.id]: fromDate.createdAt,
      [fromString.id]: fromString.createdAt,
    })
  })

  it('keeps listing the other properties when a document has no createdAt, placing it last', async () => {
    const dated = [buildProperty(), buildProperty(), buildProperty()]
    const undated = buildProperty()
    db.state.queryResult = [
      stored(dated[0]),
      { id: undated.id, data: without(undated, 'id', 'createdAt') },
      stored(dated[1]),
      stored(dated[2]),
    ]

    const result = await getProperties()

    expect(ids(result)).toEqual([...newestFirst(dated), undated.id])
    expect(consoleError).not.toHaveBeenCalled()
  })

  it('returns each document with its Firestore id and stored fields', async () => {
    const property = buildProperty({ amenities: ['pileta'], terms: ['apto-credito'] })
    db.state.queryResult = [stored(property)]

    const [result] = await getProperties()

    expect(result).toEqual(property)
  })

  it('filters by keyword in memory, case-insensitively, across title, description, city and address', async () => {
    const term = 'Palermo'
    const inTitle = buildProperty({ title: `Departamento en ${term} Soho` })
    const inDescription = buildProperty({ description: `Excelente ubicación, a metros de ${term.toUpperCase()}` })
    const inCity = buildProperty({ location: { city: term.toLowerCase() } })
    const inAddress = buildProperty({ location: { address: `Av. ${term} 1200` } })
    const unrelated = buildProperty()
    const all = [inTitle, inDescription, inCity, inAddress, unrelated]
    db.state.queryResult = all.map((property) => stored(property))

    const result = await getProperties({ q: term.toLowerCase() })

    expect(ids(result)).toEqual(newestFirst([inTitle, inDescription, inCity, inAddress]))
    expect(db.state.constraints).toEqual([])
  })

  it('returns an empty list when no property matches the keyword', async () => {
    db.state.queryResult = [buildProperty(), buildProperty()].map((property) => stored(property))
    expect(await getProperties({ q: 'zzz-no-match' })).toEqual([])
  })

  it('returns an empty list and logs the error when Firestore fails', async () => {
    const failure = new Error('firestore unavailable')
    db.state.queryError = failure

    await expect(getProperties({ type: 'Casa' })).resolves.toEqual([])
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), failure)
  })
})

describe('getPropertyBySlug', () => {
  it('returns null for an empty slug without querying Firestore', async () => {
    expect(await getPropertyBySlug('')).toBeNull()
    expect(db.state.collections).toEqual([])
  })

  it('queries a single property by exact slug', async () => {
    const { slug } = buildProperty()

    await getPropertyBySlug(slug)

    expect(db.state.collections).toEqual(['properties'])
    expect(db.state.constraints).toEqual<Constraint[]>([['slug', '==', slug]])
    expect(db.state.limit).toBe(1)
  })

  it('returns the property with its id and an ISO createdAt', async () => {
    const property = buildProperty()
    db.state.queryResult = [stored(property)]

    expect(await getPropertyBySlug(property.slug)).toEqual(property)
  })

  it('serializes a plain Date createdAt saved by older code', async () => {
    const property = buildProperty()
    db.state.queryResult = [stored(property, new Date(property.createdAt))]

    expect((await getPropertyBySlug(property.slug))?.createdAt).toBe(property.createdAt)
  })

  it('still returns a property that was saved without createdAt', async () => {
    const property = buildProperty()
    db.state.queryResult = [{ id: property.id, data: without(property, 'id', 'createdAt') }]

    const result = await getPropertyBySlug(property.slug)

    expect(result?.id).toBe(property.id)
    expect(result?.title).toBe(property.title)
  })

  it('returns null when no property has that slug', async () => {
    db.state.queryResult = []
    expect(await getPropertyBySlug(buildProperty().slug)).toBeNull()
  })

  it('returns null and logs the error when Firestore fails', async () => {
    const failure = new Error('permission denied')
    db.state.queryError = failure

    expect(await getPropertyBySlug(buildProperty().slug)).toBeNull()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), failure)
  })
})

describe('createProperty', () => {
  const newPropertyData = () => without(buildProperty(), 'id', 'createdAt')

  it('stores the property stamped with the creation time and returns the new id', async () => {
    const now = new Date('2026-05-04T10:20:30.000Z')
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(now)
    const data = newPropertyData()
    const newId = buildProperty().id
    db.state.add.mockResolvedValue({ id: newId })

    const result = await createProperty(data)

    expect(result).toEqual({ success: true, id: newId })
    expect(db.state.collections).toEqual(['properties'])
    expect(db.state.add).toHaveBeenCalledTimes(1)
    const [saved] = db.state.add.mock.calls[0]
    expect(saved).toEqual({ ...data, createdAt: now })
  })

  it('refreshes the home, listing and admin pages after creating', async () => {
    db.state.add.mockResolvedValue({ id: buildProperty().id })

    await createProperty(newPropertyData())

    expect(revalidatePath.mock.calls.map(([path]) => path).sort()).toEqual(['/', '/admin', '/propiedades'])
  })

  it('reports failure without refreshing any page when Firestore rejects the write', async () => {
    const failure = new Error('quota exceeded')
    db.state.add.mockRejectedValue(failure)

    const result = await createProperty(newPropertyData())

    expect(result).toMatchObject({ success: false })
    expect(result).toHaveProperty('error', expect.any(String))
    expect(revalidatePath).not.toHaveBeenCalled()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), failure)
  })
})

describe('updateProperty', () => {
  it('updates the document with the given id and data', async () => {
    const { id, title, price } = buildProperty()
    const changes = { title, price }

    const result = await updateProperty(id, changes)

    expect(result).toEqual({ success: true })
    expect(db.state.update).toHaveBeenCalledWith(id, changes)
  })

  it('ignores id and createdAt sent by the client so they are never overwritten', async () => {
    const property = buildProperty()

    await updateProperty(property.id, property)

    const [, written] = db.state.update.mock.calls[0] as [string, Record<string, unknown>]
    expect(written).not.toHaveProperty('id')
    expect(written).not.toHaveProperty('createdAt')
    expect(written).toMatchObject({ title: property.title, slug: property.slug, price: property.price })
  })

  it('refreshes the home, listing, admin and the detail page at the new slug', async () => {
    const { id, slug } = buildProperty()

    await updateProperty(id, { slug })

    expect(revalidatePath.mock.calls.map(([path]) => path).sort()).toEqual(
      ['/', '/admin', '/propiedades', `/propiedades/${slug}`].sort(),
    )
  })

  it('refreshes the detail page by id when the update does not include a slug', async () => {
    const { id, price } = buildProperty()

    await updateProperty(id, { price })

    expect(revalidatePath).toHaveBeenCalledWith(`/propiedades/${id}`)
  })

  it('reports failure without refreshing any page when the update fails', async () => {
    const failure = new Error('not found')
    db.state.update.mockRejectedValue(failure)
    const { id, title } = buildProperty()

    const result = await updateProperty(id, { title })

    expect(result).toMatchObject({ success: false, error: expect.any(String) })
    expect(revalidatePath).not.toHaveBeenCalled()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), failure)
  })
})

describe('deleteProperty', () => {
  it('deletes every Cloudinary image before deleting the Firestore document', async () => {
    const property = buildProperty({ public_ids: ['folder/a', 'folder/b', 'folder/c'] })
    db.state.docs.set(property.id, stored(property).data)

    const result = await deleteProperty(property.id)

    expect(result).toEqual({ success: true })
    const firestoreDelete = `firestore:delete:${property.id}`
    expect(db.state.events.at(-1)).toBe(firestoreDelete)
    expect(db.state.events.slice(0, -1).sort()).toEqual(
      property.public_ids.map((publicId) => `cloudinary:destroy:${publicId}`).sort(),
    )
  })

  it('skips Cloudinary when the property has no images', async () => {
    const property = buildProperty({ public_ids: [] })
    db.state.docs.set(property.id, stored(property).data)

    await deleteProperty(property.id)

    expect(deleteCloudinaryImage).not.toHaveBeenCalled()
    expect(db.state.remove).toHaveBeenCalledWith(property.id)
  })

  it('still deletes the document when it no longer exists or has no image list', async () => {
    const missingId = buildProperty().id
    const legacy = buildProperty()
    db.state.docs.set(legacy.id, without(stored(legacy).data, 'public_ids'))

    expect(await deleteProperty(missingId)).toEqual({ success: true })
    expect(await deleteProperty(legacy.id)).toEqual({ success: true })

    expect(deleteCloudinaryImage).not.toHaveBeenCalled()
    expect(db.state.remove.mock.calls).toEqual([[missingId], [legacy.id]])
  })

  describe('when Cloudinary cannot delete some images', () => {
    /** Makes Cloudinary fail for the given public ids and succeed for the rest. */
    const failCloudinaryFor = (failing: string[]) =>
      deleteCloudinaryImage.mockImplementation(async (publicId: string) => {
        db.state.events.push(`cloudinary:destroy:${publicId}`)
        return failing.includes(publicId) ? { success: false, error: 'Failed to delete image' } : { success: true }
      })

    const withImages = (count: number) => {
      const publicIds = Array.from({ length: count }, (_, i) => `inmobiliaria/${buildProperty().id}-${i}`)
      return buildProperty({
        public_ids: publicIds,
        images: publicIds.map((publicId) => `https://res.cloudinary.com/demo/image/upload/${publicId}.jpg`),
      })
    }

    it('keeps the property and reports how many images failed', async () => {
      const property = withImages(3)
      const failing = [property.public_ids[1]]
      failCloudinaryFor(failing)
      db.state.docs.set(property.id, stored(property).data)

      const result = await deleteProperty(property.id)

      expect(result).toMatchObject({ success: false, reason: 'image-delete-failed', failedImages: failing.length })
      expect(db.state.remove).not.toHaveBeenCalled()
    })

    it('removes the images that were deleted so the property shows no broken pictures', async () => {
      const property = withImages(3)
      const failing = [property.public_ids[0], property.public_ids[2]]
      failCloudinaryFor(failing)
      db.state.docs.set(property.id, stored(property).data)

      await deleteProperty(property.id)

      const remainingIndexes = property.public_ids.flatMap((publicId, i) => (failing.includes(publicId) ? [i] : []))
      expect(db.state.update).toHaveBeenCalledWith(property.id, {
        public_ids: remainingIndexes.map((i) => property.public_ids[i]),
        images: remainingIndexes.map((i) => property.images[i]),
      })
      expect(revalidatePath).toHaveBeenCalled()
    })

    it('keeps legacy image URLs that have no Cloudinary id when removing the deleted ones', async () => {
      const property = withImages(2)
      const legacyUrl = `https://res.cloudinary.com/demo/image/upload/legacy-${property.id}.jpg`
      const legacy = { ...property, images: [...property.images, legacyUrl] }
      failCloudinaryFor([property.public_ids[1]])
      db.state.docs.set(property.id, stored(legacy).data)

      await deleteProperty(property.id)

      expect(db.state.update).toHaveBeenCalledWith(property.id, {
        public_ids: [property.public_ids[1]],
        images: [property.images[1], legacyUrl],
      })
    })

    it('refreshes the property page when some of its images were removed', async () => {
      const property = withImages(2)
      failCloudinaryFor([property.public_ids[0]])
      db.state.docs.set(property.id, stored(property).data)

      await deleteProperty(property.id)

      expect(revalidatePath.mock.calls.map(([path]) => path)).toContain(`/propiedades/${property.slug}`)
    })

    it('leaves the property untouched when no image could be deleted', async () => {
      const property = withImages(2)
      failCloudinaryFor(property.public_ids)
      db.state.docs.set(property.id, stored(property).data)

      const result = await deleteProperty(property.id)

      expect(result).toMatchObject({ success: false, failedImages: property.public_ids.length })
      expect(db.state.update).not.toHaveBeenCalled()
      expect(db.state.remove).not.toHaveBeenCalled()
    })
  })

  it('refreshes the home, listing, admin and the deleted property page after deleting', async () => {
    const property = buildProperty()
    db.state.docs.set(property.id, stored(property).data)

    await deleteProperty(property.id)

    expect(revalidatePath.mock.calls.map(([path]) => path).sort()).toEqual(
      ['/', '/admin', '/propiedades', `/propiedades/${property.slug}`].sort(),
    )
  })

  it('reports failure without refreshing any page when the Firestore delete fails', async () => {
    const failure = new Error('deadline exceeded')
    db.state.remove.mockRejectedValue(failure)
    const property = buildProperty()
    db.state.docs.set(property.id, stored(property).data)

    const result = await deleteProperty(property.id)

    expect(result).toMatchObject({ success: false, error: expect.any(String) })
    expect(revalidatePath).not.toHaveBeenCalled()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), failure)
  })
})
