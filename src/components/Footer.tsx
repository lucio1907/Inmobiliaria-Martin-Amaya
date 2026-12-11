'use client'

import { useSettings } from '@/components/SettingsProvider'
import Link from "next/link"
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, ArrowUpRight } from "lucide-react"
import Logo from '@/components/Logo'
import ScrollReveal from '@/components/ScrollReveal'
import TikTokIcon from '@/components/icons/TikTokIcon'
import { isProfileUrl } from '@/lib/social'
import { useScroll } from "@/hooks/useScroll"

const navigationLinks = [
  { name: 'Inicio', path: '/' },
  { name: 'Propiedades', path: '/#propiedades' },
  { name: 'Servicios', path: '/#servicios' },
  { name: 'Nosotros', path: '/#nosotros' },
  { name: 'Contacto', path: '/#contacto' },
]

const featuredLinks = [
  { name: 'Casas en Venta', path: '/propiedades?type=Casa&operation=Venta' },
  { name: 'Departamentos', path: '/propiedades?type=Departamento' },
  { name: 'Alquileres', path: '/propiedades?operation=Alquiler' },
  { name: 'Lotes y Terrenos', path: '/propiedades?type=Lote' },
]

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { handleScrollToSection } = useScroll();
  const settings = useSettings()

  // Only networks the admin configured with a real profile get an icon
  const socialLinks = [
    { label: 'Instagram', href: settings.social.instagram, icon: <Instagram size={16} strokeWidth={1.5} /> },
    { label: 'Facebook', href: settings.social.facebook, icon: <Facebook size={16} strokeWidth={1.5} /> },
    { label: 'TikTok', href: settings.social.tiktok, icon: <TikTokIcon size={15} /> },
    { label: 'LinkedIn', href: settings.social.linkedin, icon: <Linkedin size={16} strokeWidth={1.5} /> },
  ].filter(({ href }) => isProfileUrl(href))

  return (
    <footer className="mt-24 bg-navy pt-20 pb-10 text-on-navy-soft md:mt-32">
      <div className="container-custom">
        <ScrollReveal className="mb-16 grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">

          {/* Brand Column */}
          <div className="space-y-6 lg:col-span-5">
            <Link
              href="/"
              onClick={(e) => handleScrollToSection(e, '/')}
              className="inline-block"
            >
              <Logo tone="dark" />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed">
              {settings.about.summary || "Tu Inmobiliaria de Confianza M.P. N° 4022. Ofrecemos un servicio personalizado para encontrar la propiedad de tus sueños."}
            </p>
            {socialLinks.length > 0 && (
              <div className="flex items-center gap-2">
                {socialLinks.map(({ label, href, icon }) => (
                  <a
                    key={label}
                    href={href.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-navy-line text-on-navy-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-gold hover:text-gold"
                  >
                    {icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links Column */}
          <div className="lg:col-span-2">
            <h4 className="eyebrow mb-6 text-gold">Navegación</h4>
            <ul className="space-y-3">
              {navigationLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.path}
                    onClick={link.path.startsWith('/#') ? (e) => handleScrollToSection(e, link.path.substring(1)) : undefined}
                    className="link-underline text-sm transition-colors hover:text-on-navy"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Properties Column */}
          <div className="lg:col-span-2">
            <h4 className="eyebrow mb-6 text-gold">Destacados</h4>
            <ul className="space-y-3">
              {featuredLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.path}
                    className="link-underline text-sm transition-colors hover:text-on-navy"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3">
            <h4 className="eyebrow mb-6 text-gold">Contacto</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-gold" />
                <span>
                  {settings.contact.office || "Oficina Central"}<br />
                  {settings.contact.address || "Buenos Aires, Argentina"}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={16} strokeWidth={1.5} className="shrink-0 text-gold" />
                <a href={`https://wa.me/${settings.whatsapp.number || '5491112345678'}`} target="_blank" rel="noopener noreferrer" className="link-underline transition-colors hover:text-on-navy">
                  {settings.contact.phone || "+54 9 11 1234-5678"}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={16} strokeWidth={1.5} className="shrink-0 text-gold" />
                <a href={`mailto:${settings.contact.email || "info@martin-amaya.com"}`} className="link-underline break-all transition-colors hover:text-on-navy">
                  {settings.contact.email || "info@martin-amaya.com"}
                </a>
              </li>
            </ul>
          </div>
        </ScrollReveal>

        {/* Oversized wordmark */}
        <ScrollReveal distance={24} className="mb-10 overflow-hidden border-t border-navy-line pt-10">
          <p className="select-none text-center font-wordmark text-[17vw] leading-[0.85] md:text-left tracking-[0.04em] text-on-navy lg:text-[12rem]">
            J.MARTIN <span className="text-gold">AMAYA</span>
          </p>
        </ScrollReveal>

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-6 border-t border-navy-line pt-8 md:flex-row">
          <p className="order-2 text-center text-xs text-on-navy-soft/70 md:order-1 md:text-left">
            &copy; {currentYear} J. Martin Amaya Inmobiliaria. Todos los derechos reservados.
          </p>
          <div className="order-1 flex flex-wrap items-center justify-center gap-6 text-xs md:order-2">
            <Link href="/privacidad" className="link-underline text-on-navy-soft/70 transition-colors hover:text-on-navy">
              Política de Privacidad
            </Link>
            <Link href="/terminos" className="link-underline text-on-navy-soft/70 transition-colors hover:text-on-navy">
              Términos de Servicio
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="group inline-flex items-center gap-1 text-on-navy-soft/70 transition-colors hover:text-on-navy"
            >
              Volver arriba
              <ArrowUpRight size={14} strokeWidth={1.5} className="-rotate-45 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
