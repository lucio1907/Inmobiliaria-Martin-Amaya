'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Property } from '@/types/property'
import { createProperty, updateProperty } from '@/app/actions/properties'
import { deleteCloudinaryImage } from '@/app/actions/cloudinary'
import { CldUploadWidget, CldImage } from 'next-cloudinary'
import { Trash2, Image as ImageIcon, Loader2 } from 'lucide-react'
import Select, { SelectOption } from '@/components/ui/Select'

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

export default function PropertyForm({ initialData, isEditing = false }: { initialData?: Property, isEditing?: boolean }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<Omit<Property, 'id' | 'createdAt'>>(
    initialData || {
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
  )

  // Auto-generate slug from title
  useEffect(() => {
    if (!isEditing && formData.title) {
      const suggestedSlug = formData.title
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setFormData(prev => ({ ...prev, slug: suggestedSlug }));
    }
  }, [formData.title, isEditing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    // Auto-generate slug if empty
    const finalData = { ...formData }
    if (!finalData.slug) {
      finalData.slug = finalData.title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')
    }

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
      <div className="card p-6 md:p-8 lg:p-10">
        <h2 className="font-display text-2xl md:text-3xl text-ink mb-8 border-b border-line pb-4">Información General</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="md:col-span-2">
            <label className="field-label">Título de la Propiedad</label>
            <input 
              type="text" 
              required
              className="field-input"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            />
          </div>
          <div className="md:col-span-2">
            <label className="field-label">Descripción</label>
            <textarea 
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
            <label className="field-label">Precio</label>
            <div className="flex gap-3">
              <Select
                className="w-28 shrink-0"
                value={formData.currency}
                onChange={(currency) => setFormData(prev => ({ ...prev, currency }))}
                options={CURRENCY_OPTIONS}
              />
              <input 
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
            <label className="field-label">Slug (URL)</label>
            <input 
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="field-label">Ciudad / Barrio</label>
            <input 
              type="text" required
              className="field-input"
              value={formData.location.city}
              onChange={(e) => setFormData(prev => ({ ...prev, location: { ...prev.location, city: e.target.value } }))}
            />
          </div>
          <div>
            <label className="field-label">
              {formData.type === 'Lote' ? 'Coordenadas' : 'Dirección'}
            </label>
            <input 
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label">m² Totales</label>
              <input 
                type="number" required
                className="field-input"
                value={formData.features.m2_total === 0 ? '' : formData.features.m2_total}
                onChange={(e) => {
                  const val = e.target.value === '' ? 0 : Number(e.target.value);
                  setFormData(prev => ({ ...prev, features: { ...prev.features, m2_total: val } }));
                }}
              />
            </div>
            {formData.type === 'Lote' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="field-label">Frente (m)</label>
                  <input 
                    type="number"
                    className="field-input"
                    value={formData.features.dimensions?.front === 0 ? '' : formData.features.dimensions?.front}
                    onChange={(e) => {
                      const val = e.target.value === '' ? 0 : Number(e.target.value);
                      setFormData(prev => ({ 
                        ...prev, 
                        features: { 
                          ...prev.features, 
                          dimensions: { ...prev.features.dimensions!, front: val } 
                        } 
                      }));
                    }}
                  />
                </div>
                <div>
                  <label className="field-label">Fondo (m)</label>
                  <input 
                    type="number"
                    className="field-input"
                    value={formData.features.dimensions?.depth === 0 ? '' : formData.features.dimensions?.depth}
                    onChange={(e) => {
                      const val = e.target.value === '' ? 0 : Number(e.target.value);
                      setFormData(prev => ({ 
                        ...prev, 
                        features: { 
                          ...prev.features, 
                          dimensions: { ...prev.features.dimensions!, depth: val } 
                        } 
                      }));
                    }}
                  />
                </div>
              </div>
            )}
            {formData.type !== 'Lote' && (
              <div>
                <label className="field-label">Ambientes</label>
                <input 
                  type="number" required
                  className="field-input"
                  value={formData.features.rooms === 0 ? '' : formData.features.rooms}
                  onChange={(e) => {
                    const val = e.target.value === '' ? 0 : Number(e.target.value);
                    setFormData(prev => ({ ...prev, features: { ...prev.features, rooms: val } }));
                  }}
                />
              </div>
            )}
          </div>
          {formData.type !== 'Lote' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="field-label">Baños</label>
                <input 
                  type="number" required
                  className="field-input"
                  value={formData.features.bathrooms === 0 ? '' : formData.features.bathrooms}
                  onChange={(e) => {
                    const val = e.target.value === '' ? 0 : Number(e.target.value);
                    setFormData(prev => ({ ...prev, features: { ...prev.features, bathrooms: val } }));
                  }}
                />
              </div>
              <div className="flex items-center pt-6">
                 <label className="flex items-center gap-3 cursor-pointer select-none group">
                   <div className="relative flex items-center justify-center">
                     <input 
                       type="checkbox"
                       className="peer w-5 h-5 rounded border border-line-strong bg-surface transition-colors duration-200 cursor-pointer appearance-none checked:bg-accent checked:border-accent focus-visible:ring-2 focus-visible:ring-accent/15"
                       checked={formData.features.garage}
                       onChange={(e) => setFormData(prev => ({ ...prev, features: { ...prev.features, garage: e.target.checked } }))}
                     />
                     <svg className="absolute w-3.5 h-3.5 text-canvas pointer-events-none opacity-0 peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                       <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                     </svg>
                   </div>
                   <span className="text-sm text-ink-soft group-hover:text-ink transition-colors">Tiene Cochera</span>
                 </label>
              </div>
            </div>
          )}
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
                onSuccess={(result: any) => {
                  setFormData(prev => ({
                    ...prev,
                    images: [...prev.images, result.info.secure_url],
                    public_ids: [...prev.public_ids, result.info.public_id]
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
