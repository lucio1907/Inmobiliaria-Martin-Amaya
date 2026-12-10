'use client'

import { useEffect, useState } from 'react'
import { getProperties, deleteProperty } from '@/app/actions/properties'
import { Property } from '@/types/property'
import { Plus, Pencil, Trash2, ExternalLink, Star } from 'lucide-react'
import Link from 'next/link'
import { CldImage } from 'next-cloudinary'
import { motion } from 'framer-motion'
import DeleteModal from '@/components/admin/DeleteModal'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

export default function AdminDashboard() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean, propertyId: string, propertyTitle: string }>({
    isOpen: false,
    propertyId: '',
    propertyTitle: ''
  })

  const fetchProperties = async () => {
    const data = await getProperties()
    setProperties(data)
    setLoading(false)
  }

  // Initial load; ignore the response if the page unmounted before it arrived
  useEffect(() => {
    let ignore = false
    getProperties().then((data) => {
      if (ignore) return
      setProperties(data)
      setLoading(false)
    })
    return () => { ignore = true }
  }, [])

  const handleDelete = async (id: string, title: string) => {
    setDeleteModal({
      isOpen: true,
      propertyId: id,
      propertyTitle: title
    })
  }

  const confirmDelete = async () => {
    if (deleteModal.propertyId) {
      await deleteProperty(deleteModal.propertyId)
      fetchProperties()
    }
  }

  if (loading) return (
    <div className="w-full h-full min-h-[60vh] flex justify-center items-center">
      <div className="w-10 h-10 border-2 border-line border-t-accent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10 pb-8 border-b border-line">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
        >
          <h1 className="heading-display text-4xl md:text-5xl mb-3">Panel de Control</h1>
          <p className="text-ink-soft">Gestiona tu catálogo de propiedades y exclusivas.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.08, ease: EASE_OUT_EXPO }}
        >
          <Link href="/admin/nueva" className="btn-primary">
            <Plus size={18} strokeWidth={1.5} />
            <span>Nueva Propiedad</span>
          </Link>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.16, ease: EASE_OUT_EXPO }}
        className="card overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-line bg-muted/50">
                <th className="eyebrow px-6 py-4 font-medium">Propiedad</th>
                <th className="eyebrow px-6 py-4 font-medium">Estado</th>
                <th className="eyebrow px-6 py-4 font-medium">Precio</th>
                <th className="eyebrow px-6 py-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {properties.map((p, i) => (
                <motion.tr
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.24 + (i * 0.04), ease: EASE_OUT_EXPO }}
                  key={p.id}
                  className="group hover:bg-muted/60 transition-colors duration-300"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="relative w-20 h-14 rounded-lg overflow-hidden bg-muted shrink-0">
                        {p.images?.[0] ? (
                          <CldImage
                            src={p.images[0]}
                            alt=""
                            width={160}
                            height={112}
                            crop="fill"
                            gravity="auto"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out-expo"
                          />
                        ) : (
                          <div className="w-full h-full bg-muted flex items-center justify-center text-[10px] text-ink-faint">No Img</div>
                        )}
                      </div>
                      <div>
                        <span className="block font-medium text-ink">{p.title}</span>
                        <span className="text-sm text-ink-soft">{p.location.city}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${
                        p.status === 'available' ? 'bg-accent-soft text-accent' : 'bg-muted text-ink-soft'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${p.status === 'available' ? 'bg-accent' : 'bg-ink-faint'}`} />
                        {p.status === 'available' ? 'Disponible' : p.status}
                      </span>
                      {p.featured && (
                        <Star size={14} strokeWidth={1.5} className="text-accent fill-accent" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-medium text-ink tabular-nums">{p.currency} {p.price.toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1">
                      <Link href={`/propiedades/${p.slug}`} target="_blank" className="p-2.5 text-ink-faint hover:text-ink hover:bg-surface rounded-lg transition-colors duration-300">
                        <ExternalLink size={17} strokeWidth={1.5} />
                      </Link>
                      <Link href={`/admin/editar/${p.id}`} className="p-2.5 text-ink-faint hover:text-accent hover:bg-accent-soft rounded-lg transition-colors duration-300">
                        <Pencil size={17} strokeWidth={1.5} />
                      </Link>
                      <button onClick={() => handleDelete(p.id, p.title)} className="p-2.5 text-ink-faint hover:text-danger hover:bg-danger-soft rounded-lg transition-colors duration-300">
                        <Trash2 size={17} strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {properties.length === 0 && !loading && (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center text-ink-soft">
                    No hay propiedades registradas. ¡Agrega la primera!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      <DeleteModal 
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmDelete}
        title={deleteModal.propertyTitle}
      />
    </div>
  )
}
