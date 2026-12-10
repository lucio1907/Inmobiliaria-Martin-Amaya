'use client'

import { useEffect, useId, useRef, useState, KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

export interface SelectOption<T extends string> {
  value: T
  label: string
}

interface SelectProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: readonly SelectOption<T>[]
  /** Id for the trigger button, so a <label htmlFor> can point at it. */
  id?: string
  /** Accessible name when there is no visible <label> pointing at `id`. */
  ariaLabel?: string
  className?: string
  disabled?: boolean
}

/**
 * Custom single-select listbox. Replaces the native <select>, whose option list
 * is drawn by the operating system and cannot be styled.
 * Keyboard: ArrowUp/ArrowDown/Home/End move, Enter/Space select, Escape/Tab close.
 */
export default function Select<T extends string>({
  value,
  onChange,
  options,
  id,
  ariaLabel,
  className = '',
  disabled = false,
}: SelectProps<T>) {
  const generatedId = useId()
  const triggerId = id ?? `${generatedId}-trigger`
  const listboxId = `${generatedId}-listbox`

  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value))
  const selected = options[selectedIndex]

  const open = () => {
    setActiveIndex(selectedIndex)
    setIsOpen(true)
  }

  const choose = (index: number) => {
    const option = options[index]
    if (option && option.value !== value) onChange(option.value)
    setIsOpen(false)
  }

  // Close when clicking outside the component
  useEffect(() => {
    if (!isOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [isOpen])

  // Keep the highlighted option visible in long lists
  useEffect(() => {
    if (!isOpen) return
    const node = listRef.current?.children[activeIndex] as HTMLElement | undefined
    node?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, isOpen])

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return
    const last = options.length - 1

    if (!isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        open()
      }
      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex((index) => Math.min(last, index + 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex((index) => Math.max(0, index - 1))
        break
      case 'Home':
        event.preventDefault()
        setActiveIndex(0)
        break
      case 'End':
        event.preventDefault()
        setActiveIndex(last)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        choose(activeIndex)
        break
      case 'Escape':
        event.preventDefault()
        setIsOpen(false)
        break
      case 'Tab':
        setIsOpen(false)
        break
    }
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        id={triggerId}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={isOpen ? `${listboxId}-option-${activeIndex}` : undefined}
        disabled={disabled}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        onKeyDown={onKeyDown}
        className={`field-input flex items-center justify-between gap-3 text-left disabled:opacity-50 ${
          isOpen ? 'border-accent ring-2 ring-accent/15' : ''
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          className={`shrink-0 text-ink-faint transition-transform duration-300 ease-out-expo ${isOpen ? 'rotate-180 text-accent' : ''}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={triggerId}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="absolute left-0 right-0 z-30 mt-1.5 max-h-64 origin-top overflow-auto rounded-lg border border-line bg-surface py-1.5 shadow-lg shadow-navy/10"
          >
            {options.map((option, index) => {
              const isSelected = option.value === value
              const isActive = index === activeIndex
              return (
                <li
                  key={option.value}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onPointerEnter={() => setActiveIndex(index)}
                  onClick={() => choose(index)}
                  className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors duration-150 ${
                    isActive ? 'bg-muted text-ink' : 'text-ink-soft'
                  } ${isSelected ? 'font-medium text-ink' : ''}`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && <Check size={15} strokeWidth={1.75} className="shrink-0 text-accent" />}
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
