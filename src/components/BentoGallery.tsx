'use client'

import { useState, useEffect } from 'react'
import { CldImage } from 'next-cloudinary'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import ImageReveal from '@/components/motion/ImageReveal'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export default function BentoGallery({ images, title }: { images: string[], title: string }) {
  const [selectedImage, setSelectedImage] = useState<number | null>(null)

  useEffect(() => {
    if (selectedImage !== null) {
      document.body.style.overflow = 'hidden'
      document.documentElement.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
      document.documentElement.style.overflow = 'unset'
    }
    return () => { 
      document.body.style.overflow = 'unset'
      document.documentElement.style.overflow = 'unset'
    }
  }, [selectedImage])

  if (!images || images.length === 0) return (
    <div className="aspect-video rounded-xl bg-muted flex items-center justify-center">
      <span className="eyebrow">Sin imágenes disponibles</span>
    </div>
  )

  const showMore = images.length > 5
  const displayImages = images.slice(0, 5)

  const openLightbox = (index: number) => setSelectedImage(index)
  const closeLightbox = () => setSelectedImage(null)
  
  const nextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation()
    setSelectedImage((prev) => (prev !== null && prev < images.length - 1 ? prev + 1 : 0))
  }

  const prevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation()
    setSelectedImage((prev) => (prev !== null && prev > 0 ? prev - 1 : images.length - 1))
  }

  return (
    <>
      <div className={cn(
        "grid gap-2 md:gap-4",
        images.length === 1 && "grid-cols-1",
        images.length === 2 && "grid-cols-1 md:grid-cols-2 auto-rows-[250px] md:auto-rows-[400px]",
        images.length >= 3 && "grid-cols-2 md:grid-cols-4 auto-rows-[150px] md:auto-rows-[300px]"
      )}>
        {displayImages.map((img, i) => (
          <div
            key={i}
            onClick={() => openLightbox(i)}
            className={cn(
              "relative rounded-lg overflow-hidden bg-muted cursor-pointer group",
              images.length === 1 && "aspect-video md:aspect-[21/9]",
              images.length >= 3 && i === 0 && "col-span-2 row-span-2",
              images.length === 3 && i > 0 && "col-span-1 md:col-span-2 row-span-1",
              images.length === 4 && i === 1 && "col-span-1 md:col-span-2 row-span-1",
              images.length === 4 && i > 1 && "col-span-1 row-span-1",
              images.length >= 5 && i > 0 && "col-span-1 row-span-1"
            )}
          >
            <ImageReveal immediate delay={0.15 + i * 0.08} className="absolute inset-0">
              <CldImage
                src={img}
                alt={`${title} - Imagen ${i + 1}`}
                fill
                priority={i === 0}
                className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                sizes={i === 0 ? "(max-width: 768px) 100vw, 1000px" : "(max-width: 768px) 50vw, 500px"}
              />
            </ImageReveal>

            <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/10 transition-colors duration-500 flex items-center justify-center">
              <Maximize2 strokeWidth={1.5} className="text-canvas opacity-0 group-hover:opacity-100 transition-opacity duration-500 w-5 h-5 md:w-6 md:h-6" />
            </div>

            {i === 4 && showMore && (
              <div className="absolute inset-0 bg-ink/55 flex flex-col items-center justify-center text-canvas pointer-events-none">
                <span className="font-display text-4xl md:text-5xl leading-none">+{images.length - 5}</span>
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] mt-2">Fotos</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selectedImage !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[100] bg-ink/90 flex items-center justify-center p-4 md:p-12"
          >
            <button 
              onClick={closeLightbox}
              className="absolute top-4 right-4 md:top-8 md:right-8 z-50 rounded-full border border-canvas/20 p-3 text-canvas/70 transition-colors duration-300 hover:border-canvas/60 hover:text-canvas"
            >
              <X size={20} strokeWidth={1.5} />
            </button>

            <button 
              onClick={prevImage}
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-50 rounded-full border border-canvas/20 p-3 md:p-4 text-canvas/70 transition-colors duration-300 hover:border-canvas/60 hover:text-canvas"
            >
              <ChevronLeft size={24} strokeWidth={1.5} />
            </button>

            <button 
              onClick={nextImage}
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-50 rounded-full border border-canvas/20 p-3 md:p-4 text-canvas/70 transition-colors duration-300 hover:border-canvas/60 hover:text-canvas"
            >
              <ChevronRight size={24} strokeWidth={1.5} />
            </button>

            <motion.div
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.97, opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              className="relative w-full h-full flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <CldImage
                src={images[selectedImage]}
                alt={`${title} - Vista completa`}
                width={1920}
                height={1080}
                className="max-w-full max-h-full object-contain rounded-lg"
              />
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 py-4 text-sm tabular-nums text-canvas/60">
                {selectedImage + 1} / {images.length}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
