'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, X } from 'lucide-react'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

interface DeleteModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
}

export default function DeleteModal({ isOpen, onClose, onConfirm, title }: DeleteModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/40"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
            className="relative w-full max-w-md card overflow-hidden"
          >
            <div className="p-7 md:p-8">
              <div className="flex justify-between items-start mb-6">
                <div className="w-11 h-11 bg-danger-soft rounded-lg flex items-center justify-center">
                  <AlertTriangle className="text-danger" size={20} strokeWidth={1.5} />
                </div>
                <button
                  type="button"
                  aria-label="Cerrar"
                  onClick={onClose}
                  className="p-2 text-ink-faint hover:text-ink hover:bg-muted rounded-lg transition-colors"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              <div className="space-y-3 mb-8">
                <h3 className="heading-display text-3xl">
                  ¿Eliminar propiedad?
                </h3>
                <p className="text-sm text-ink-soft leading-relaxed">
                  Estás a punto de eliminar <span className="text-ink font-medium">{title}</span>. Esta acción no se puede deshacer y borrará también todas las imágenes asociadas.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={onClose}
                  className="btn-secondary flex-1"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    onConfirm()
                    onClose()
                  }}
                  className="btn-danger flex-1"
                >
                  Confirmar Borrado
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
