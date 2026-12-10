'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { MessageCircle } from 'lucide-react'
import Select from '@/components/ui/Select'
import { useSettings } from '@/components/SettingsProvider'
import { buildContactMessage, buildWhatsAppUrl, CONTACT_INTERESTS } from '@/lib/whatsapp'

const MESSAGE_MAX_LENGTH = 500

const contactSchema = z.object({
  name: z.string().trim().min(2, { message: 'Ingrese su nombre' }),
  // The empty placeholder is a valid input value but never a valid answer
  interest: z
    .union([z.literal(''), z.enum(CONTACT_INTERESTS)])
    .pipe(z.enum(CONTACT_INTERESTS, { message: 'Seleccione qué está buscando' })),
  message: z
    .string()
    .max(MESSAGE_MAX_LENGTH, { message: `El mensaje puede tener hasta ${MESSAGE_MAX_LENGTH} caracteres` }),
})

type ContactFormInput = z.input<typeof contactSchema>
type ContactFormValues = z.output<typeof contactSchema>

const INTEREST_OPTIONS = [
  { value: '' as const, label: 'Seleccione una opción' },
  ...CONTACT_INTERESTS.map((interest) => ({ value: interest, label: interest })),
]

/**
 * Collects a short contact request and continues the conversation on WhatsApp
 * with the message already written. Nothing is sent to a server.
 */
export default function ContactForm() {
  const settings = useSettings()
  const [whatsAppUrl, setWhatsAppUrl] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormInput, unknown, ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', interest: '', message: '' },
  })

  const onSubmit = (data: ContactFormValues) => {
    const url = buildWhatsAppUrl(settings.whatsapp.number, buildContactMessage(data))
    window.open(url, '_blank', 'noopener,noreferrer')
    setWhatsAppUrl(url)
  }

  const startOver = () => {
    reset()
    setWhatsAppUrl(null)
  }

  const errorClassName = 'mt-2 text-xs text-danger'

  return (
    <div className="card p-6 sm:p-8 lg:p-12">
      <h3 className="mb-3 font-display text-3xl text-ink md:text-4xl">Escríbanos por WhatsApp</h3>
      <p className="mb-10 text-sm text-ink-soft md:text-base">
        Complete estos datos y continúe la conversación con un asesor por WhatsApp.
      </p>

      {whatsAppUrl ? (
        <div className="flex animate-fade-rise flex-col items-center py-10 text-center" role="status">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft">
            <MessageCircle size={24} strokeWidth={1.5} className="text-accent" />
          </div>
          <h4 className="mb-2 font-display text-2xl text-ink md:text-3xl">¡Listo! Continúe en WhatsApp</h4>
          <p className="mb-8 max-w-md text-sm text-ink-soft md:text-base">
            Abrimos WhatsApp con su consulta ya escrita. Si no se abrió, use el botón.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer" className="btn-accent">
              <MessageCircle size={16} strokeWidth={1.5} />
              Abrir WhatsApp
            </a>
            <button type="button" onClick={startOver} className="btn-secondary">
              Escribir otra consulta
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="animate-fade-in space-y-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="field-label">Nombre *</label>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                {...register('name')}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
                className="field-input aria-[invalid=true]:border-danger"
                placeholder="Ej. Juan Pérez"
              />
              {errors.name && <p id="contact-name-error" className={errorClassName}>{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="contact-interest" className="field-label">¿Qué está buscando? *</label>
              <Controller
                control={control}
                name="interest"
                render={({ field }) => (
                  <Select id="contact-interest" value={field.value} onChange={field.onChange} options={INTEREST_OPTIONS} />
                )}
              />
              {errors.interest && <p className={errorClassName}>{errors.interest.message}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="field-label">Mensaje (opcional)</label>
            <textarea
              id="contact-message"
              {...register('message')}
              maxLength={MESSAGE_MAX_LENGTH}
              aria-invalid={!!errors.message}
              className="field-input min-h-[120px] resize-y aria-[invalid=true]:border-danger"
              placeholder="Cuéntenos qué propiedad le interesa, zona, presupuesto…"
            />
            {errors.message && <p className={errorClassName}>{errors.message.message}</p>}
          </div>

          <div className="flex justify-end border-t border-line pt-8">
            <button type="submit" className="btn-accent w-full sm:w-auto">
              <MessageCircle size={16} strokeWidth={1.5} />
              Enviar por WhatsApp
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
