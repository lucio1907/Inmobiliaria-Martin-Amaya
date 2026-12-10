import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildProperty } from '@/test/factories'
import { slugify } from '@/lib/slug'
import { AMENITY_OPTIONS, TERM_OPTIONS } from '@/lib/property-options'
import type { Property } from '@/types/property'
import PropertyForm from './PropertyForm'

const mocks = vi.hoisted(() => ({
  createProperty: vi.fn(),
  updateProperty: vi.fn(),
  deleteCloudinaryImage: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
  back: vi.fn(),
}))

vi.mock('@/app/actions/properties', () => ({
  createProperty: mocks.createProperty,
  updateProperty: mocks.updateProperty,
}))
vi.mock('@/app/actions/cloudinary', () => ({ deleteCloudinaryImage: mocks.deleteCloudinaryImage }))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push, refresh: mocks.refresh, back: mocks.back }),
}))

type PropertyType = Property['type']
type Payload = Omit<Property, 'id' | 'createdAt'>

/** Option label shown by the "Tipo" select for each property type. */
const TYPE_LABEL: Record<PropertyType, string> = {
  Casa: 'Casa',
  Depto: 'Departamento',
  Lote: 'Lote/Terreno',
  Local: 'Local Comercial',
}
const ALL_TYPES = Object.keys(TYPE_LABEL) as PropertyType[]

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** A field associated with its <label>; required labels end with a visual "*". */
const field = (label: string) => screen.getByLabelText(new RegExp(`^${escapeRegExp(label)}\\*?$`))
const queryField = (label: string) => screen.queryByLabelText(new RegExp(`^${escapeRegExp(label)}\\*?$`))

/**
 * Some labels are not associated with their control (no htmlFor/id), so the control is
 * located inside the block that holds the visible label.
 */
/** Finds a control by its visible label; required labels end with an aria-hidden `*`. */
const byLabel = (label: string) => screen.getByLabelText(new RegExp(`^${label.replace(/[()]/g, '\\$&')}\\*?$`))

const subsection = (name: string) => screen.queryByRole('heading', { level: 3, name })

function setup(props: { initialData?: Property; isEditing?: boolean } = {}) {
  const user = userEvent.setup()
  const view = render(<PropertyForm {...props} />)

  const chooseFromSelect = async (combobox: HTMLElement, optionLabel: string) => {
    await user.click(combobox)
    await user.click(screen.getByRole('option', { name: optionLabel }))
  }

  return {
    user,
    view,
    title: () => byLabel('Título de la Propiedad'),
    description: () => byLabel('Descripción'),
    price: () => byLabel('Precio'),
    currency: () => screen.getByRole('combobox', { name: 'Moneda' }),
    slug: () => byLabel('Slug (URL)'),
    city: () => byLabel('Ciudad / Barrio'),
    addressOrCoordinates: (label: 'Dirección' | 'Coordenadas') => byLabel(label),
    chooseType: (type: PropertyType) => chooseFromSelect(screen.getByRole('combobox', { name: 'Tipo' }), TYPE_LABEL[type]),
    chooseFromSelect,
    submit: () =>
      user.click(screen.getByRole('button', { name: props.isEditing ? 'Guardar Cambios' : 'Crear Propiedad' })),
  }
}

type Form = ReturnType<typeof setup>

/** Fills every required field of a non-lot property from `source` and returns what was typed. */
async function fillRequired(form: Form, source: Property) {
  const { user } = form
  await user.type(form.title(), source.title)
  await user.type(form.description(), source.description)
  await user.type(form.price(), String(source.price))
  await user.type(form.city(), source.location.city)
  await user.type(form.addressOrCoordinates('Dirección'), source.location.address)
  await user.type(field('m² Totales'), String(source.features.m2_total))
  await user.type(field('Ambientes'), String(source.features.rooms))
  await user.type(field('Baños'), String(source.features.bathrooms))
}

const createdPayload = (): Payload => {
  expect(mocks.createProperty).toHaveBeenCalledTimes(1)
  return mocks.createProperty.mock.calls[0][0] as Payload
}
const updatedCall = (): [string, Payload] => {
  expect(mocks.updateProperty).toHaveBeenCalledTimes(1)
  return mocks.updateProperty.mock.calls[0] as [string, Payload]
}

/** Visual required marks vs. controls the browser treats as required. */
function requiredCounts(container: HTMLElement) {
  const marks = Array.from(container.querySelectorAll('[aria-hidden="true"]')).filter((node) => node.textContent === '*')
  const requiredControls = container.querySelectorAll('input[required], textarea[required], select[required]')
  return { marks: marks.length, required: requiredControls.length }
}

describe('PropertyForm', () => {
  beforeEach(() => {
    mocks.createProperty.mockResolvedValue({ success: true })
    mocks.updateProperty.mockResolvedValue({ success: true })
    mocks.deleteCloudinaryImage.mockResolvedValue({ success: true })
  })

  describe('fields per property type', () => {
    it('shows the full house layout by default', () => {
      setup()

      for (const name of ['Ubicación', 'Superficie', 'Distribución', 'Estado y costos', 'Comodidades', 'Condiciones comerciales']) {
        expect(subsection(name)).toBeInTheDocument()
      }
      expect(subsection('Departamento')).not.toBeInTheDocument()
      for (const label of ['m² Totales', 'm² Cubiertos', 'm² Semicubiertos', 'm² Terreno']) {
        expect(field(label)).toBeInTheDocument()
      }
      expect(byLabel('Dirección')).toBeInTheDocument()
    })

    it('reduces a lot to location, surface with front/depth and commercial terms', async () => {
      const form = setup()

      await form.chooseType('Lote')

      expect(subsection('Ubicación')).toBeInTheDocument()
      expect(subsection('Superficie')).toBeInTheDocument()
      expect(subsection('Condiciones comerciales')).toBeInTheDocument()
      for (const name of ['Distribución', 'Estado y costos', 'Departamento', 'Comodidades']) {
        expect(subsection(name)).not.toBeInTheDocument()
      }
      for (const label of ['m² Totales', 'Frente (m)', 'Fondo (m)']) expect(field(label)).toBeInTheDocument()
      for (const label of ['m² Cubiertos', 'm² Semicubiertos', 'm² Terreno', 'Ambientes', 'Baños', 'Cocheras']) {
        expect(queryField(label)).not.toBeInTheDocument()
      }
      // A lot is located by coordinates instead of a street address
      expect(form.addressOrCoordinates('Coordenadas')).toBeInTheDocument()
      expect(screen.queryByText('Dirección', { selector: 'label' })).not.toBeInTheDocument()
    })

    it('adds the apartment details and drops land surface for an apartment', async () => {
      const form = setup()

      await form.chooseType('Depto')

      expect(subsection('Departamento')).toBeInTheDocument()
      expect(screen.getByLabelText('Piso')).toBeInTheDocument()
      expect(screen.getByRole('combobox', { name: 'Disposición' })).toBeInTheDocument()
      expect(screen.getByRole('combobox', { name: 'Orientación' })).toBeInTheDocument()
      expect(queryField('m² Terreno')).not.toBeInTheDocument()
      expect(field('m² Cubiertos')).toBeInTheDocument()
      expect(subsection('Comodidades')).toBeInTheDocument()
    })

    it.each<PropertyType>(['Casa', 'Local'])('keeps land surface and no apartment section for %s', async (type) => {
      const form = setup()
      await form.chooseType('Lote') // start from a different layout so the switch is observable

      await form.chooseType(type)

      expect(field('m² Terreno')).toBeInTheDocument()
      expect(subsection('Departamento')).not.toBeInTheDocument()
      expect(subsection('Distribución')).toBeInTheDocument()
    })

    it.each(ALL_TYPES)('marks with "*" exactly the controls that are required (%s)', async (type) => {
      const form = setup()
      await form.chooseType(type)

      const { marks, required } = requiredCounts(form.view.container)
      expect(required).toBeGreaterThan(0)
      expect(marks).toBe(required)
    })
  })

  describe('slug', () => {
    it('generates the slug from the title while creating', async () => {
      const form = setup()
      const { title } = buildProperty({ title: 'Casa con Pileta en Ñuñoa — Oportunidad' })

      await form.user.type(form.title(), title)

      expect(form.slug()).toHaveValue(slugify(title))
    })

    it('keeps the stored slug when the title is edited', async () => {
      const property = buildProperty()
      const form = setup({ initialData: property, isEditing: true })

      await form.user.clear(form.title())
      await form.user.type(form.title(), `${property.title} renovada`)

      expect(form.slug()).toHaveValue(property.slug)
    })

    it('stores a URL-safe version of a hand-written slug', async () => {
      const property = buildProperty()
      const form = setup({ initialData: property, isEditing: true })
      const handWritten = '  Mi Slug Personalizado!! '

      await form.user.clear(form.slug())
      await form.user.type(form.slug(), handWritten)
      await form.submit()

      expect(updatedCall()[1].slug).toBe(slugify(handWritten))
    })

    it('keeps an existing slug untouched when editing without changing it, so published URLs keep working', async () => {
      const legacySlug = 'Casa_Centro--Histórico'
      const property = buildProperty({ slug: legacySlug })
      const form = setup({ initialData: property, isEditing: true })

      await form.submit()

      expect(updatedCall()[1].slug).toBe(legacySlug)
    })

    it('falls back to the title when the typed slug has no URL-safe characters', async () => {
      const property = buildProperty()
      const form = setup({ initialData: property, isEditing: true })

      await form.user.clear(form.slug())
      await form.user.type(form.slug(), '!!!')
      await form.submit()

      expect(updatedCall()[1].slug).toBe(slugify(property.title))
    })

    it('derives the slug from the title when it is left empty while editing', async () => {
      const property = buildProperty()
      const form = setup({ initialData: property, isEditing: true })

      await form.user.clear(form.slug())
      await form.submit()

      expect(updatedCall()[1].slug).toBe(slugify(property.title))
    })
  })

  describe('submit', () => {
    it('never writes the document id or the server-managed createdAt back when editing', async () => {
      const property = buildProperty()
      const form = setup({ initialData: property, isEditing: true })

      await form.submit()

      const [id, payload] = updatedCall()
      expect(id).toBe(property.id)
      expect(payload).not.toHaveProperty('id')
      expect(payload).not.toHaveProperty('createdAt')
    })

    it('creates the property with the typed values and returns to the admin list', async () => {
      const source = buildProperty()
      const form = setup()

      await fillRequired(form, source)
      await form.submit()

      const payload = createdPayload()
      expect(payload).toMatchObject({
        title: source.title,
        slug: slugify(source.title),
        description: source.description,
        price: source.price,
        location: { city: source.location.city, address: source.location.address },
        features: {
          m2_total: source.features.m2_total,
          rooms: source.features.rooms,
          bathrooms: source.features.bathrooms,
        },
      })
      expect(mocks.updateProperty).not.toHaveBeenCalled()
      await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/admin'))
    })

    it('sends the chosen operation, currency, status and featured flag', async () => {
      const source = buildProperty()
      const form = setup()
      await fillRequired(form, source)

      await form.chooseFromSelect(screen.getByRole('combobox', { name: 'Operación' }), 'Alquiler')
      await form.chooseFromSelect(form.currency(), 'ARS')
      await form.user.click(screen.getByRole('button', { name: 'Vendido' }))
      await form.user.click(screen.getByRole('checkbox', { name: 'Propiedad Destacada' }))
      await form.submit()

      expect(createdPayload()).toMatchObject({ operation: 'Alquiler', currency: 'ARS', status: 'sold', featured: true })
    })

    it('saves a lot with coordinates instead of an address', async () => {
      const source = buildProperty({ type: 'Lote', location: { coordinates: '-34.8656, -58.5355' } })
      const form = setup()
      await form.chooseType('Lote')

      await form.user.type(form.title(), source.title)
      await form.user.type(form.description(), source.description)
      await form.user.type(form.price(), String(source.price))
      await form.user.type(form.city(), source.location.city)
      await form.user.type(form.addressOrCoordinates('Coordenadas'), source.location.coordinates!)
      await form.user.type(field('m² Totales'), String(source.features.m2_total))
      await form.submit()

      expect(createdPayload()).toMatchObject({
        type: 'Lote',
        location: { city: source.location.city, coordinates: source.location.coordinates },
      })
    })

    it('updates the edited property by id with the changed values', async () => {
      const property = buildProperty()
      const form = setup({ initialData: property, isEditing: true })
      const newPrice = property.price + 12_345

      await form.user.clear(form.price())
      await form.user.type(form.price(), String(newPrice))
      await form.submit()

      const [id, payload] = updatedCall()
      expect(id).toBe(property.id)
      expect(payload).toMatchObject({ title: property.title, slug: property.slug, price: newPrice })
      expect(mocks.createProperty).not.toHaveBeenCalled()
      await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/admin'))
    })

    it('stays on the form and alerts when saving fails', async () => {
      mocks.updateProperty.mockRejectedValue(new Error('network down'))
      vi.spyOn(console, 'error').mockImplementation(() => {})
      const alert = vi.spyOn(window, 'alert').mockImplementation(() => {})
      const form = setup({ initialData: buildProperty(), isEditing: true })

      await form.submit()

      await waitFor(() => expect(alert).toHaveBeenCalledWith('Error al guardar la propiedad'))
      expect(mocks.push).not.toHaveBeenCalled()
      expect(screen.getByRole('button', { name: 'Guardar Cambios' })).toBeEnabled()
    })

    it('goes back without saving on "Cancelar"', async () => {
      const form = setup({ initialData: buildProperty(), isEditing: true })

      await form.user.click(screen.getByRole('button', { name: 'Cancelar' }))

      expect(mocks.back).toHaveBeenCalledTimes(1)
      expect(mocks.updateProperty).not.toHaveBeenCalled()
    })
  })

  describe('garages', () => {
    it.each([
      [2, true],
      [0, false],
    ])('stores %d garages with the legacy garage flag = %s', async (garages, flag) => {
      const property = buildProperty({ features: { garages: 1, garage: true } })
      const form = setup({ initialData: property, isEditing: true })

      await form.user.clear(field('Cocheras'))
      if (garages > 0) await form.user.type(field('Cocheras'), String(garages))
      await form.submit()

      expect(updatedCall()[1].features).toMatchObject({ garages, garage: flag })
    })

    it('shows one garage for legacy properties that only stored the yes/no flag', async () => {
      const legacy = buildProperty({ features: { garage: true, garages: undefined } })
      const form = setup({ initialData: legacy, isEditing: true })

      expect(field('Cocheras')).toHaveValue(1)
      await form.submit()

      expect(updatedCall()[1].features).toMatchObject({ garages: 1, garage: true })
    })

    it('shows no garages for legacy properties without one', async () => {
      const legacy = buildProperty({ features: { garage: false, garages: undefined } })
      const form = setup({ initialData: legacy, isEditing: true })

      expect(field('Cocheras')).toHaveValue(null)
      await form.submit()

      expect(updatedCall()[1].features).toMatchObject({ garages: 0, garage: false })
    })
  })

  describe('amenity and term chips', () => {
    it('toggles a chip on and off, exposing its state with aria-pressed', async () => {
      const form = setup()
      const chip = screen.getByRole('button', { name: AMENITY_OPTIONS[0].label })

      expect(chip).toHaveAttribute('aria-pressed', 'false')
      await form.user.click(chip)
      expect(chip).toHaveAttribute('aria-pressed', 'true')
      await form.user.click(chip)
      expect(chip).toHaveAttribute('aria-pressed', 'false')
    })

    it('submits exactly the amenities and terms left selected', async () => {
      const property = buildProperty({ amenities: [], terms: [] })
      const form = setup({ initialData: property, isEditing: true })
      const [keptAmenity, droppedAmenity, otherAmenity] = AMENITY_OPTIONS.slice(-3)
      const [keptTerm] = TERM_OPTIONS.slice(-1)

      for (const option of [keptAmenity, droppedAmenity, otherAmenity, keptTerm]) {
        await form.user.click(screen.getByRole('button', { name: option.label }))
      }
      await form.user.click(screen.getByRole('button', { name: droppedAmenity.label }))
      await form.submit()

      const payload = updatedCall()[1]
      expect(payload.amenities).toEqual([keptAmenity.value, otherAmenity.value])
      expect(payload.terms).toEqual([keptTerm.value])
    })

    it('starts with the stored amenities and terms pressed', () => {
      const amenities = AMENITY_OPTIONS.slice(1, 3).map((option) => option.value)
      const terms = TERM_OPTIONS.slice(0, 1).map((option) => option.value)
      setup({ initialData: buildProperty({ amenities, terms }), isEditing: true })

      for (const option of [...AMENITY_OPTIONS, ...TERM_OPTIONS]) {
        const isStored = (amenities as string[]).includes(option.value) || (terms as string[]).includes(option.value)
        expect(screen.getByRole('button', { name: option.label })).toHaveAttribute('aria-pressed', String(isStored))
      }
    })

    it('offers only commercial terms for a lot', async () => {
      const form = setup()
      await form.chooseType('Lote')

      for (const option of AMENITY_OPTIONS) {
        expect(screen.queryByRole('button', { name: option.label })).not.toBeInTheDocument()
      }
      for (const option of TERM_OPTIONS) {
        expect(screen.getByRole('button', { name: option.label })).toBeInTheDocument()
      }
    })
  })

  describe('images', () => {
    it('removes an image with its Cloudinary asset and saves the remaining ones', async () => {
      const property = buildProperty({
        images: ['https://res.cloudinary.example/a.jpg', 'https://res.cloudinary.example/b.jpg'],
        public_ids: ['inmobiliaria/a', 'inmobiliaria/b'],
      })
      const form = setup({ initialData: property, isEditing: true })
      expect(screen.getByText('PORTADA')).toBeInTheDocument()

      const removeButtons = screen.getAllByRole('button', { name: /^Eliminar imagen/ })
      expect(removeButtons).toHaveLength(property.images.length)
      await form.user.click(removeButtons[0])

      expect(mocks.deleteCloudinaryImage).toHaveBeenCalledWith(property.public_ids[0])
      await form.submit()
      expect(updatedCall()[1]).toMatchObject({
        images: [property.images[1]],
        public_ids: [property.public_ids[1]],
      })
    })
  })
})
