'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

interface ScrollRevealProps {
  children: ReactNode
  direction?: 'up' | 'down' | 'left' | 'right' | 'none'
  delay?: number
  duration?: number
  distance?: number
  className?: string
}

/**
 * Fades and slightly shifts its content into place the first time it enters the viewport.
 */
export default function ScrollReveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.9,
  distance = 16,
  className = '',
}: ScrollRevealProps) {
  const variants = {
    hidden: {
      opacity: 0,
      x: direction === 'left' ? -distance : direction === 'right' ? distance : 0,
      y: direction === 'up' ? distance : direction === 'down' ? -distance : 0,
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
    },
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      transition={{ delay, duration, ease: EASE_OUT_EXPO }}
      variants={variants}
      className={className}
    >
      {children}
    </motion.div>
  )
}
