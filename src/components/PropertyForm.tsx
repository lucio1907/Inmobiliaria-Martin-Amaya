'use client'

import { useState, useEffect, useId } from 'react'
import { useRouter } from 'next/navigation'
import { Property } from '@/types/property'
import { createProperty, updateProperty } from '@/app/actions/properties'
import { deleteCloudinaryImage } from '@/app/actions/cloudinary'
import { CldUploadWidget, CldImage, type CloudinaryUploadWidgetResults } from 'next-cloudinary'
import { Trash2, Image as ImageIcon, Loader2, Check } from 'lucide-react'
import Select, { SelectOption } from '@/components/ui/Select'
import { slugify } from '@/lib/slug'
import {
  AMENITY_OPTIONS,
  CONDITION_OPTIONS,
  DISPOSITION_OPTIONS,
  ORIENTATION_OPTIONS,
  TERM_OPTIONS,
  garageCount,
} from '@/lib/property-options'

const OPERATION_OPTIONS: SelectOption<Property['operation']>[] = [
  { value: 'Venta', label: 'Venta' },
  { value: 'Alquiler', label: 'Alquiler' },
]

const TYPE_OPTIONS: SelectOption<Property['type']>[] = [
  { value: 'Casa', label: 'Casa' },
  { value: 'Depto', label: 'Departamento' },
  { value: 'Lote', label: 'Lote/Terreno' },
  { value: 'Local', label: 'Local Comercial' },
]

const CURRENCY_OPTIONS: SelectOption<Property['currency']>[] = [
  { value: 'USD', label: 'USD' },
  { value: 'ARS', label: 'ARS' },
]

const UNSPECIFIED = { value: '', label: 'Sin especificar' } as const

/** Visual marker for required fields. Screen readers get the input's `required` attribute instead. */
function RequiredMark() {
  return <span aria-hidden="true" className="ml-0.5 text-accent">*</span>
}

/** Numeric input where an empty field means "not set" (undefined). */
function NumberField({
  label,
  value,
  onChange,
  required = false,
  placeholder,
}: {
  label: string
  value: number | undefined
  onChange: (value: number | undefined) => void
  required?: boolean
  placeholder?: string
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <RequiredMark />}
      </label>
      <input
        id={id}
        type="number"
        min={0}
        required={required}
        placeholder={placeholder}
        className="field-input"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
      />
    </div>
  )
}

/** Compact multi-select rendered as toggleable chips. */
function ChipGroup<T extends string>({
  options,
  selected,
  onChange,
}: {
  options: { value: T; label: string }[]
  selected: T[]
  onChange: (next: T[]) => void
}) {
  const toggle = (value: T) =>
    onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value])

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isOn = selected.includes(option.value)
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isOn}
            onClick={() => toggle(option.value)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-200 ${
              isOn
                ? 'border-accent bg-accent-soft text-accent-strong'
                : 'border-line text-ink-soft hover:border-line-strong hover:text-ink'
            }`}
          >
            {isOn && <Check size={13} strokeWidth={2} />}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

/** Form state excludes server-owned fields so they are never sent back on update. */
function toEditable(property: Property): Omit<Property, 'id' | 'createdAt'> {
  const editable: Partial<Property> = { ...property }
  delete editable.id
  delete editable.createdAt
  return editable as Omit<Property, 'id' | 'createdAt'>
}

function SubsectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-5 text-sm font-medium text-ink">{children}</h3>
}

export default function PropertyForm({ initialData, isEditing = false }: { initialData?: Property, isEditing?: boolean }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<Omit<Property, 'id' | 'createdAt'>>(() => {
    const base: Omit<Property, 'id' | 'createdAt'> = initialData ? toEditable(initialData) : {
      slug: '',
      title: '',
      description: '',
      price: 0,
      currency: 'USD',
      operation: 'Venta',
      type: 'Casa',
      location: { city: '', address: '', coordinates: '' },
      features: { 
        m2_total: 0, 
        rooms: 0, 
        bathrooms: 0, 
        garage: false,
        dimensions: { front: 0, depth: 0 }
      },
      images: [],
      public_ids: [],
      status: 'available',
      featured: false,
    }
    // Older properties only stored a yes/no garage flag
    return { ...base, features: { ...base.features, garages: garageCount(base.features) } }
  })

  const setFeatures = (patch: Partial<Property['features']>) =>
    setFormData(prev => ({ ...prev, features: { ...prev.features, ...patch } }))

  // Auto-generate slug from title
  useEffect(() => {
    if (!isEditing && formData.title) {
      setFormData(prev => ({ ...prev, slug: slugify(formData.title) }));
    }
  }, [formData.title, isEditing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    // An unchanged slug on an existing property is kept as-is so its published URL keeps working.
    // Otherwise store a URL-safe slug, falling back to the title when nothing usable was typed.
    const slugUnchanged = isEditing && formData.slug === initialData?.slug
    const slug = slugUnchanged ? formData.slug : slugify(formData.slug) || slugify(formData.title)
    const finalData = { ...formData, slug }

    try {
      if (isEditing && initialData?.id) {
        await updateProperty(initialData.id, finalData)
      } else {
        await createProperty(finalData)
      }
      router.push('/admin')
      router.refresh()
    } catch (error) {
      console.error(error)
      alert('Error al guardar la propiedad')
    } finally {
      setLoading(false)
    }
  }

  const removeImage = async (index: number) => {
    const publicId = formData.public_ids[index]
    
    // Optimistic UI update
    setFormData(prev => {
      const newImages = [...prev.images]
      const newPublicIds = [...prev.public_ids]
      newImages.splice(index, 1)
      newPublicIds.splice(index, 1)
      return { ...prev, images: newImages, public_ids: newPublicIds }
    })

    // Background delete from Cloudinary
    if (publicId) {
      try {
        await deleteCloudinaryImage(publicId)
      } catch (error) {
        console.error('Error background deleting image:', error)
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <p className="text-sm text-ink-faint">
        Los campos marcados con <span className="text-accent">*</span> son obligatorios.
      </p>
      <div className="card p-6 md:p-8 lg:p-10">
        <h2 className="font-display text-2xl md:text-3xl text-ink mb-8 border-b border-line pb-4">Información General</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="md:col-span-2">
            <label htmlFor="property-title" className="field-label">Título de la Propiedad<RequiredMark /></label>
            <input 
              id="property-title"
              type="text" 
              required
              className="field-input"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="property-description" className="field-label">Descripción<RequiredMark /></label>
            <textarea 
              id="property-description"
              rows={5}
              required
              className="field-input resize-none"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="property-operation" className="field-label">Operación</label>
            <Select
              id="property-operation"
              value={formData.operation}
              onChange={(operation) => setFormData(prev => ({ ...prev, operation }))}
              options={OPERATION_OPTIONS}
            />
          </div>
          <div>
            <label htmlFor="property-type" className="field-label">Tipo</label>
            <Select
              id="property-type"
              value={formData.type}
              onChange={(type) => setFormData(prev => ({ ...prev, type }))}
              options={TYPE_OPTIONS}
            />
          </div>
          <div>
            <label htmlFor="property-price" className="field-label">Precio<RequiredMark /></label>
            <div className="flex gap-3">
              <Select
                ariaLabel="Moneda"
                className="w-28 shrink-0"
                value={formData.currency}
                onChange={(currency) => setFormData(prev => ({ ...prev, currency }))}
                options={CURRENCY_OPTIONS}
              />
              <input 
                id="property-price"
                type="number" 
                required
                className="field-input flex-grow"
                value={formData.price === 0 ? '' : formData.price}
                onChange={(e) => {
                  const val = e.target.value === '' ? 0 : Number(e.target.value);
                  setFormData(prev => ({ ...prev, price: val }));
                }}
              />
            </div>
          </div>
          <div>
            <label htmlFor="property-slug" className="field-label">Slug (URL)</label>
            <input 
              id="property-slug"
              type="text" 
              placeholder="ej: casa-moderna-en-nordelta"
              className="field-input"
              value={formData.slug}
              onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
            />
          </div>
        </div>
      </div>

      <div className="card p-6 md:p-8 lg:p-10">
        <h2 className="font-display text-2xl md:text-3xl text-ink mb-8 border-b border-line pb-4">Ubicación y Características</h2>

        <div className="space-y-10">
          <section>
            <SubsectionTitle>Ubicación</SubsectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="property-city" className="field-label">Ciudad / Barrio<RequiredMark /></label>
            <input 
              id="property-city"
              type="text" required
              className="field-input"
              value={formData.location.city}
              onChange={(e) => setFormData(prev => ({ ...prev, location: { ...prev.location, city: e.target.value } }))}
            />
          </div>
          <div>
            <label htmlFor="property-address" className="field-label">
              {formData.type === 'Lote' ? 'Coordenadas' : 'Dirección'}
              <RequiredMark />
            </label>
            <input 
              id="property-address"
              type="text" required
              className="field-input"
              placeholder={formData.type === 'Lote' ? 'ej: -34.8656, -58.5355' : 'ej: Calle Falsa 123'}
              value={formData.type === 'Lote' ? (formData.location.coordinates || '') : formData.location.address}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                location: { 
                  ...prev.location, 
                  [formData.type === 'Lote' ? 'coordinates' : 'address']: e.target.value 
                } 
              }))}
            />
          </div>
            </div>
          </section>

          <section className="border-t border-line pt-8">
            <SubsectionTitle>Superficie</SubsectionTitle>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <NumberField
                label="m² Totales"
                required
                value={formData.features.m2_total === 0 ? undefined : formData.features.m2_total}
                onChange={(v) => setFeatures({ m2_total: v ?? 0 })}
              />
              {formData.type === 'Lote' ? (
                <>
                  <NumberField
                    label="Frente (m)"
                    value={formData.features.dimensions?.front === 0 ? undefined : formData.features.dimensions?.front}
                    onChange={(v) => setFeatures({ dimensions: { ...formData.features.dimensions!, front: v ?? 0 } })}
                  />
                  <NumberField
                    label="Fondo (m)"
                    value={formData.features.dimensions?.depth === 0 ? undefined : formData.features.dimensions?.depth}
                    onChange={(v) => setFeatures({ dimensions: { ...formData.features.dimensions!, depth: v ?? 0 } })}
                  />
                </>
              ) : (
                <>
                  <NumberField
                    label="m² Cubiertos"
                    value={formData.features.m2_covered}
                    onChange={(v) => setFeatures({ m2_covered: v })}
                  />
                  <NumberField
                    label="m² Semicubiertos"
                    value={formData.features.m2_semicovered}
                    onChange={(v) => setFeatures({ m2_semicovered: v })}
                  />
                  {formData.type !== 'Depto' && (
                    <NumberField
                      label="m² Terreno"
                      value={formData.features.m2_land}
                      onChange={(v) => setFeatures({ m2_land: v })}
                    />
                  )}
                </>
              )}
            </div>
          </section>

          {formData.type !== 'Lote' && (
            <section className="border-t border-line pt-8">
              <SubsectionTitle>Distribución</SubsectionTitle>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <NumberField
                  label="Ambientes"
                  required
                  value={formData.features.rooms === 0 ? undefined : formData.features.rooms}
                  onChange={(v) => setFeatures({ rooms: v ?? 0 })}
                />
                <NumberField
                  label="Dormitorios"
                  value={formData.features.bedrooms}
                  onChange={(v) => setFeatures({ bedrooms: v })}
                />
                <NumberField
                  label="Baños"
                  required
                  value={formData.features.bathrooms === 0 ? undefined : formData.features.bathrooms}
                  onChange={(v) => setFeatures({ bathrooms: v ?? 0 })}
                />
                <NumberField
                  label="Cocheras"
                  value={formData.features.garages || undefined}
                  onChange={(v) => setFeatures({ garages: v ?? 0, garage: (v ?? 0) > 0 })}
                />
              </div>
            </section>
          )}

          {formData.type !== 'Lote' && (
            <section className="border-t border-line pt-8">
              <SubsectionTitle>Estado y costos</SubsectionTitle>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <NumberField
                  label="Antigüedad (años)"
                  placeholder="0 = a estrenar"
                  value={formData.features.age}
                  onChange={(v) => setFeatures({ age: v })}
                />
                <div>
                  <label htmlFor="property-condition" className="field-label">Estado</label>
                  <Select
                    id="property-condition"
                    value={formData.features.condition ?? ''}
                    onChange={(v) => setFeatures({ condition: v || undefined })}
                    options={[UNSPECIFIED, ...CONDITION_OPTIONS]}
                  />
                </div>
                <NumberField
                  label="Expensas (ARS / mes)"
                  value={formData.expenses}
                  onChange={(v) => setFormData(prev => ({ ...prev, expenses: v }))}
                />
              </div>
            </section>
          )}

          {formData.type === 'Depto' && (
            <section className="border-t border-line pt-8">
              <SubsectionTitle>Departamento</SubsectionTitle>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="property-floor" className="field-label">Piso</label>
                  <input
                    id="property-floor"
                    type="text"
                    placeholder="ej: 3 o PB"
                    className="field-input"
                    value={formData.features.floor ?? ''}
                    onChange={(e) => setFeatures({ floor: e.target.value || undefined })}
                  />
                </div>
                <div>
                  <label htmlFor="property-disposition" className="field-label">Disposición</label>
                  <Select
                    id="property-disposition"
                    value={formData.features.disposition ?? ''}
                    onChange={(v) => setFeatures({ disposition: v || undefined })}
                    options={[UNSPECIFIED, ...DISPOSITION_OPTIONS]}
                  />
                </div>
                <div>
                  <label htmlFor="property-orientation" className="field-label">Orientación</label>
                  <Select
                    id="property-orientation"
                    value={formData.features.orientation ?? ''}
                    onChange={(v) => setFeatures({ orientation: v || undefined })}
                    options={[UNSPECIFIED, ...ORIENTATION_OPTIONS]}
                  />
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      <div className="card p-6 md:p-8 lg:p-10">
        <h2 className="font-display text-2xl md:text-3xl text-ink mb-2">Comodidades y Condiciones</h2>
        <p className="mb-8 border-b border-line pb-4 text-sm text-ink-faint">Selecciona solo las que apliquen.</p>

        <div className="space-y-8">
          {formData.type !== 'Lote' && (
            <section>
              <SubsectionTitle>Comodidades</SubsectionTitle>
              <ChipGroup
                options={AMENITY_OPTIONS}
                selected={formData.amenities ?? []}
                onChange={(amenities) => setFormData(prev => ({ ...prev, amenities }))}
              />
            </section>
          )}
          <section className={formData.type === 'Lote' ? '' : 'border-t border-line pt-8'}>
            <SubsectionTitle>Condiciones comerciales</SubsectionTitle>
            <ChipGroup
              options={TERM_OPTIONS}
              selected={formData.terms ?? []}
              onChange={(terms) => setFormData(prev => ({ ...prev, terms }))}
            />
          </section>
        </div>
      </div>

      <div className="card p-6 md:p-8 lg:p-10">
        <h2 className="font-display text-2xl md:text-3xl text-ink mb-8 border-b border-line pb-4">Multimedia y Visibilidad</h2>
        <div className="space-y-10">
          <div>
            <label className="field-label mb-4">Fotos de la Propiedad</label>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {formData.images.map((url, i) => (
                <div key={i} className="relative aspect-square rounded-lg overflow-hidden group border border-line bg-muted">
                  <CldImage 
                    src={url} 
                    alt="" 
                    width={200}
                    height={200}
                    crop="fill"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out-expo" 
                  />
                  <div className="absolute inset-0 bg-ink/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <button 
                    type="button"
                    aria-label={`Eliminar imagen ${i + 1}`}
                    onClick={() => removeImage(i)}
                    className="absolute inset-0 m-auto w-9 h-9 flex items-center justify-center bg-surface text-danger hover:bg-danger hover:text-canvas rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out-expo"
                  >
                    <Trash2 size={16} strokeWidth={1.5} />
                  </button>
                  {i === 0 && (
                     <span className="absolute bottom-2 left-2 px-2 py-1 bg-surface text-accent text-[10px] font-medium tracking-[0.18em] rounded-md">PORTADA</span>
                  )}
                </div>
              ))}
              
              <CldUploadWidget 
                uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET}
                onSuccess={(result: CloudinaryUploadWidgetResults) => {
                  const info = result.info
                  if (!info || typeof info === 'string') return
                  setFormData(prev => ({
                    ...prev,
                    images: [...prev.images, info.secure_url],
                    public_ids: [...prev.public_ids, info.public_id]
                  }))
                }}
              >
                {({ open }) => (
                  <button 
                    type="button" 
                    onClick={() => open()}
                    className="aspect-square rounded-lg border border-dashed border-line-strong bg-canvas flex flex-col items-center justify-center gap-2 text-ink-faint hover:border-accent hover:text-accent hover:bg-accent-soft transition-colors duration-300 group"
                  >
                    <ImageIcon size={24} strokeWidth={1.5} className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5" />
                    <span className="text-xs font-medium">Subir Fotos</span>
                  </button>
                )}
              </CldUploadWidget>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-8 pt-8 border-t border-line">
            <label className="flex items-center gap-3 cursor-pointer select-none group">
               <div className="relative flex items-center justify-center">
                  <input 
                    type="checkbox"
                    className="peer w-5 h-5 rounded border border-line-strong bg-surface transition-colors duration-200 cursor-pointer appearance-none checked:bg-accent checked:border-accent focus-visible:ring-2 focus-visible:ring-accent/15"
                    checked={formData.featured}
                    onChange={(e) => setFormData(prev => ({ ...prev, featured: e.target.checked }))}
                  />
                 <svg className="absolute w-3.5 h-3.5 text-canvas pointer-events-none opacity-0 peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                   <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                 </svg>
               </div>
               <span className="text-sm font-medium text-ink">Propiedad Destacada</span>
            </label>

            <div className="flex flex-wrap items-center gap-4">
              <label className="text-xs font-medium text-ink-soft">Estado:</label>
              <div className="flex bg-muted p-1 rounded-lg border border-line">
                 {(['available', 'sold', 'archived'] as const).map((status) => (
                   <button
                     key={status}
                     type="button"
                     onClick={() => setFormData(prev => ({ ...prev, status }))}
                     className={`px-4 py-2 rounded-md text-xs font-medium transition-colors duration-300 ${
                       formData.status === status ? 'bg-surface text-ink border border-line' : 'border border-transparent text-ink-soft hover:text-ink'
                     }`}
                   >
                     {status === 'available' ? 'Disponible' : status === 'sold' ? 'Vendido' : 'Archivado'}
                   </button>
                 ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pb-12">
        <button 
          type="button"
          onClick={() => router.back()}
          className="btn-secondary w-full sm:w-auto"
        >
          Cancelar
        </button>
        <button 
          type="submit"
          disabled={loading}
          className="btn-accent w-full sm:w-auto sm:px-10"
        >
          {loading && <Loader2 className="animate-spin" size={18} strokeWidth={1.5} />}
          <span>{isEditing ? 'Guardar Cambios' : 'Crear Propiedad'}</span>
        </button>
      </div>
    </form>
  )
}
