'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

interface ImageRevealProps {
  children: ReactNode
  className?: string
  delay?: number
  /** Animate on mount instead of when scrolled into view. */
  immediate?: boolean
}

const clipVariants = {
  hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
  visible: { clipPath: 'inset(0% 0% 0% 0%)' },
}

const zoomVariants = {
  hidden: { scale: 1.08 },
  visible: { scale: 1 },
}

/**
 * Curtain reveal for media: the frame unveils from bottom to top while the
 * content settles from a slight zoom. Wrap an <Image>/<CldImage> with it.
 */
export default function ImageReveal({
  children,
  className = '',
  delay = 0,
  immediate = false,
}: ImageRevealProps) {
  // In immediate mode the curtain drives itself; otherwise it follows the observer wrapper
  const curtain = (
    <motion.div
      {...(immediate ? { initial: 'hidden', animate: 'visible' } : {})}
      variants={clipVariants}
      transition={{ duration: 1.2, delay, ease: EASE_OUT_EXPO }}
      className={`overflow-hidden ${className}`}
    >
      <motion.div
        className="h-full w-full"
        variants={zoomVariants}
        transition={{ duration: 1.6, delay, ease: EASE_OUT_EXPO }}
      >
        {children}
      </motion.div>
    </motion.div>
  )

  if (immediate) return curtain

  // Observe an unclipped wrapper: browsers measure visibility after clip-path,
  // so a fully clipped element never registers as in view and would stay hidden.
  return (
    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }}>
      {curtain}
    </motion.div>
  )
}
