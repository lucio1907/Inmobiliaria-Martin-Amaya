'use client'

import { motion } from 'framer-motion'
import { ElementType } from 'react'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

interface TextRevealProps {
  text: string
  as?: ElementType
  className?: string
  delay?: number
  /** Animate on mount instead of when scrolled into view. */
  immediate?: boolean
}

/**
 * Reveals text word by word, each word rising from behind a mask.
 * The full string stays available to assistive technology through a visually hidden copy.
 */
export default function TextReveal({
  text,
  as: Tag = 'span',
  className = '',
  delay = 0,
  immediate = false,
}: TextRevealProps) {
  const words = text.split(' ')
  const trigger = immediate
    ? { animate: 'visible' }
    : { whileInView: 'visible', viewport: { once: true, margin: '-60px' } }

  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden
        initial="hidden"
        {...trigger}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.06, delayChildren: delay } },
        }}
        className="inline"
      >
        {words.map((word, index) => (
          <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: '110%' },
                visible: { y: '0%', transition: { duration: 1, ease: EASE_OUT_EXPO } },
              }}
            >
              {word}
              {index < words.length - 1 ? ' ' : ''}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  )
}
