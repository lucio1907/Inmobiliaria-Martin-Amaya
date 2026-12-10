'use client'

import ContactForm from '@/components/ContactForm'
import { MapPin, Phone, Mail, Clock } from 'lucide-react'
import ScrollReveal from './ScrollReveal'
import TextReveal from './motion/TextReveal'
import { getSettings } from '@/app/actions/settings'
import { useEffect, useState } from 'react'
import { SiteSettings } from '@/types/settings'

const iconClassName =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-accent transition-colors duration-500 ease-out-expo group-hover:border-accent group-hover:bg-accent group-hover:text-canvas'

export default function ContactSection() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)

  useEffect(() => {
    getSettings().then(setSettings)
  }, [])
  return (
    <section id="contacto" className="py-20 md:py-28">
      <div className="container-custom w-full">
        <div className="mx-auto mb-14 max-w-2xl text-center md:mb-20">
          <TextReveal
            as="h2"
            text="Contacto"
            className="heading-display mb-6 text-5xl md:text-6xl lg:text-7xl"
          />
          <ScrollReveal delay={0.1}>
            <p className="text-base leading-relaxed text-ink-soft md:text-lg">
              Estamos a su disposición para asesorarlo. Contáctenos y un especialista se comunicará con usted a la brevedad.
            </p>
          </ScrollReveal>
        </div>

        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-10 xl:gap-16">

          {/* Left column: contact information */}
          <ScrollReveal className="lg:sticky lg:top-32 lg:col-span-4">
            <h3 className="eyebrow mb-8">Información</h3>

            <div className="divide-y divide-line border-y border-line">
              <div className="group flex items-start gap-5 py-6">
                <div className={iconClassName}>
                  <MapPin size={16} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="mb-1 text-sm font-medium text-ink">Oficina Central</h4>
                  <p className="text-sm leading-relaxed text-ink-soft">
                    {settings?.contact.address || "Av. Libertador 1234, Piso 5"}<br />
                    {settings?.contact.office || "Buenos Aires, Argentina"}<br />
                    {settings?.about.professional_title || "M.P. N° 4022"}
                  </p>
                </div>
              </div>

              <div className="group flex items-start gap-5 py-6">
                <div className={iconClassName}>
                  <Phone size={16} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="mb-1 text-sm font-medium text-ink">Teléfonos</h4>
                  <p className="flex flex-col items-start gap-1 text-sm leading-relaxed text-ink-soft">
                    <a href={`https://wa.me/${settings?.whatsapp.number || '5491112345678'}`} target="_blank" rel="noopener noreferrer" className="link-underline transition-colors hover:text-ink">
                      {settings?.contact.phone || "+54 9 11 1234-5678"} (WhatsApp)
                    </a>
                    <a href={`tel:${settings?.contact.phone.replace(/[^0-9]/g, '')}`} className="link-underline transition-colors hover:text-ink">
                      {settings?.contact.phone || "+54 11 4321-8765"} (Fijo)
                    </a>
                  </p>
                </div>
              </div>

              <div className="group flex items-start gap-5 py-6">
                <div className={iconClassName}>
                  <Mail size={16} strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <h4 className="mb-1 text-sm font-medium text-ink">Email</h4>
                  <p className="text-sm leading-relaxed text-ink-soft">
                    <a href={`mailto:${settings?.contact.email || "contacto@inmobiliariaamaya.com"}`} className="link-underline break-all transition-colors hover:text-ink">
                      {settings?.contact.email || "contacto@inmobiliariaamaya.com"}
                    </a>
                  </p>
                </div>
              </div>

              <div className="group flex items-start gap-5 py-6">
                <div className={iconClassName}>
                  <Clock size={16} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="mb-1 text-sm font-medium text-ink">Horarios</h4>
                  <p className="text-sm leading-relaxed text-ink-soft">
                    {settings?.contact.schedule || "Lunes a Viernes: 9:00 a 18:00 hs"}
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right column: form */}
          <ScrollReveal delay={0.15} className="lg:col-span-8">
            <ContactForm />
          </ScrollReveal>

        </div>
      </div>
    </section>
  )
}
