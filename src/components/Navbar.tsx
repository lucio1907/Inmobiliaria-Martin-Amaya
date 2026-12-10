'use client'

import Link from 'next/link'
import { useScroll } from '@/hooks/useScroll'
import Logo from '@/components/Logo'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

const navLinks = [
  { href: '/', label: 'Inicio', isScroll: true },
  { href: '/#propiedades', label: 'Propiedades Destacadas', isScroll: true },
  { href: '/#servicios', label: 'Servicios', isScroll: true },
  { href: '/#nosotros', label: 'Nosotros', isScroll: true },
  { href: '/#contacto', label: 'Contacto', isScroll: true },
]

export default function Navbar() {
  const { handleScrollToSection } = useScroll()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden'
      document.documentElement.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  const onNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, isScroll: boolean) => {
    setIsMobileMenuOpen(false)
    if (isScroll) {
      handleScrollToSection(e, href)
    }
  }

  const sectionLinks = navLinks.filter((link) => link.label !== 'Contacto')
  const contactLink = navLinks.find((link) => link.label === 'Contacto')!

  return (
    <>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
        className={`fixed inset-x-0 top-0 z-50 w-full border-b transition-[background-color,border-color] duration-500 ${
          isScrolled || isMobileMenuOpen
            ? 'border-line bg-canvas/85 backdrop-blur-md'
            : 'border-transparent bg-canvas'
        }`}
      >
        <div className="container-custom flex h-20 items-center justify-between">
          <Link
            href="/"
            onClick={(e) => onNavClick(e, '/', true)}
            className="relative z-[60]"
          >
            <Logo animated />
          </Link>

          {/* Desktop Menu */}
          <div className="hidden items-center gap-9 lg:flex">
            {sectionLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={(e) => onNavClick(e, link.href, link.isScroll)}
                className="link-underline text-sm text-ink-soft transition-colors duration-300 hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={contactLink.href}
              onClick={(e) => onNavClick(e, contactLink.href, contactLink.isScroll)}
              className="btn-primary px-5 py-2.5"
            >
              {contactLink.label}
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="relative z-[60] flex h-10 w-10 flex-col items-center justify-center gap-1.5 lg:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={isMobileMenuOpen}
          >
            <span
              className={`block h-px w-6 bg-ink transition-transform duration-500 ease-out-expo ${
                isMobileMenuOpen ? 'translate-y-[3.5px] rotate-45' : ''
              }`}
            />
            <span
              className={`block h-px w-6 bg-ink transition-transform duration-500 ease-out-expo ${
                isMobileMenuOpen ? '-translate-y-[3.5px] -rotate-45' : ''
              }`}
            />
          </button>
        </div>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
            className="fixed inset-0 z-40 flex flex-col bg-canvas pt-20 lg:hidden"
          >
            <nav className="container-custom flex flex-1 flex-col justify-center gap-2 overflow-y-auto py-10">
              {navLinks.map((link, index) => (
                <div key={link.label} className="overflow-hidden">
                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.8, delay: 0.15 + index * 0.06, ease: EASE_OUT_EXPO }}
                  >
                    <Link
                      href={link.href}
                      onClick={(e) => onNavClick(e, link.href, link.isScroll)}
                      className="flex items-baseline gap-4 border-b border-line py-4 font-display text-4xl text-ink transition-colors hover:text-accent sm:text-5xl"
                    >
                      <span className="font-sans text-xs text-ink-faint">0{index + 1}</span>
                      {link.label}
                    </Link>
                  </motion.div>
                </div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
