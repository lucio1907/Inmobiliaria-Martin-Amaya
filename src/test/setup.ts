import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { createElement, type ImgHTMLAttributes } from 'react'

afterEach(() => {
  cleanup()
})

// --- Browser APIs that jsdom does not implement -------------------------------------------

// framer-motion's whileInView relies on IntersectionObserver: report every target as visible.
class ImmediateIntersectionObserver {
  private readonly callback: IntersectionObserverCallback
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
  }
  observe(target: Element) {
    this.callback(
      [{ isIntersecting: true, intersectionRatio: 1, target } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    )
  }
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
vi.stubGlobal('IntersectionObserver', ImmediateIntersectionObserver)

// useReducedMotion and responsive hooks query media features.
vi.stubGlobal(
  'matchMedia',
  (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList,
)

Element.prototype.scrollIntoView = function scrollIntoView() {}
window.scrollTo = (() => {}) as typeof window.scrollTo

// --- Framework modules that need a real Next.js / Cloudinary runtime -------------------------

// Render optimized images as plain <img> so tests can assert on src/alt.
const FRAMEWORK_ONLY_PROPS = new Set(['fill', 'priority', 'sizes', 'crop', 'gravity', 'quality', 'placeholder', 'loader'])

function PlainImage(props: ImgHTMLAttributes<HTMLImageElement> & Record<string, unknown>) {
  const imgProps = Object.fromEntries(Object.entries(props).filter(([key]) => !FRAMEWORK_ONLY_PROPS.has(key)))
  return createElement('img', imgProps)
}

vi.mock('next/image', () => ({ default: PlainImage }))
vi.mock('next-cloudinary', () => ({
  CldImage: PlainImage,
  CldUploadWidget: ({ children }: { children: (api: { open: () => void }) => unknown }) =>
    typeof children === 'function' ? children({ open: () => {} }) : null,
}))
