'use client'

import { motion } from 'framer-motion'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

interface LogoMarkProps {
  className?: string
  /** Draw the strokes in the first time the mark enters the viewport. */
  animated?: boolean
  strokeWidth?: number
}

// Line-drawn house from the brand logo (traced from public/logo.png).
const PATHS = [
  // Outer house: left wall, roof, right wall
  'M6 190 V69 L77 1 L146 69 V190',
  // Inner offset wall and roof with the hooked return
  'M39 190 V7 L110 79 V127 H103',
  // Door
  'M63 190 V153 H91 V190',
]

/**
 * Brand house mark. Uses currentColor, so its color comes from the parent's text color.
 */
export default function LogoMark({ className = '', animated = false, strokeWidth = 3 }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 152 192"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
      aria-hidden
    >
      {PATHS.map((d, index) =>
        animated ? (
          <motion.path
            key={d}
            d={d}
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{
              pathLength: { duration: 1.6, delay: 0.2 + index * 0.25, ease: EASE_OUT_EXPO },
              opacity: { duration: 0.2, delay: 0.2 + index * 0.25 },
            }}
          />
        ) : (
          <path key={d} d={d} />
        ),
      )}
    </svg>
  )
}
