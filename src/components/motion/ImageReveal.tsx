'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

interface ImageRevealProps {
  children: ReactNode
  className?: string
  delay?: number
  /** Seconds the curtain takes to open. The content's settle-in zoom scales along with it. */
  duration?: number
  /** Animate on mount instead of when scrolled into view. */
  immediate?: boolean
}

export const DEFAULT_REVEAL_DURATION = 1.2

// The zoom outlasts the curtain slightly so the content is still settling as the frame opens
const ZOOM_TO_CURTAIN_RATIO = 4 / 3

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
  duration = DEFAULT_REVEAL_DURATION,
  immediate = false,
}: ImageRevealProps) {
  // In immediate mode the curtain drives itself; otherwise it follows the observer wrapper
  const curtain = (
    <motion.div
      {...(immediate ? { initial: 'hidden', animate: 'visible' } : {})}
      variants={clipVariants}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
      data-reveal-duration={duration}
      className={`overflow-hidden ${className}`}
    >
      <motion.div
        className="h-full w-full"
        variants={zoomVariants}
        transition={{ duration: duration * ZOOM_TO_CURTAIN_RATIO, delay, ease: EASE_OUT_EXPO }}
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
