'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, X } from 'lucide-react'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

interface SuccessModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  message: string
}

export default function SuccessModal({ isOpen, onClose, title, message }: SuccessModalProps) {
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
                <div className="w-11 h-11 bg-accent-soft rounded-lg flex items-center justify-center">
                  <CheckCircle2 className="text-accent" size={20} strokeWidth={1.5} />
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

              <div className="space-y-3 mb-8 text-left">
                <h3 className="heading-display text-3xl">
                  {title}
                </h3>
                <p className="text-sm text-ink-soft leading-relaxed">
                  {message}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={onClose}
                  className="btn-accent flex-1"
                >
                  Entendido
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
