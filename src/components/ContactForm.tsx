'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Send, Loader2, CheckCircle2, ChevronDown } from 'lucide-react'

// Definimos el esquema de validación con Zod
const contactSchema = z.object({
  fullName: z.string().min(3, { message: "El nombre debe tener al menos 3 caracteres" }),
  email: z.string().email({ message: "Ingrese un email válido" }),
  phone: z.string().min(8, { message: "Ingrese un teléfono válido" }),
  subject: z.string().min(1, { message: "Seleccione un asunto" }),
  message: z.string().min(10, { message: "El mensaje debe tener al menos 10 caracteres" })
})

type ContactFormValues = z.infer<typeof contactSchema>

export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    }
  })

  const onSubmit = async (data: ContactFormValues) => {
    setIsSubmitting(true)

    // Simulamos un envío a una API
    await new Promise(resolve => setTimeout(resolve, 1500))

    console.log("Formulario enviado:", data)
    setIsSubmitting(false)
    setIsSuccess(true)
    reset()

    // Ocultar mensaje de éxito después de 5 segundos
    setTimeout(() => {
      setIsSuccess(false)
    }, 5000)
  }

  // Base classes for form controls; invalid fields get the danger border
  const inputClassName = "field-input disabled:opacity-50 aria-[invalid=true]:border-danger"
  const errorClassName = "absolute -bottom-6 left-0 text-xs text-danger"

  return (
    <div className="card p-6 sm:p-8 lg:p-12">
      <h3 className="mb-10 font-display text-3xl text-ink md:text-4xl">Envíenos su mensaje</h3>

      {isSuccess ? (
        <div className="flex animate-fade-rise flex-col items-center justify-center py-12 text-center">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft">
            <CheckCircle2 size={24} strokeWidth={1.5} className="text-accent" />
          </div>
          <h4 className="mb-2 font-display text-2xl text-ink md:text-3xl">¡Mensaje Enviado!</h4>
          <p className="text-sm text-ink-soft md:text-base">Gracias por contactarnos. Un especialista se comunicará a la brevedad.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="animate-fade-in space-y-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Full Name */}
            <div className="relative">
              <label htmlFor="contact-fullName" className="field-label">Nombre Completo *</label>
              <input
                id="contact-fullName"
                type="text"
                {...register("fullName")}
                aria-invalid={!!errors.fullName}
                className={inputClassName}
                placeholder="Ej. Juan Pérez"
                disabled={isSubmitting}
              />
              {errors.fullName && <p className={errorClassName}>{errors.fullName.message}</p>}
            </div>

            {/* Email */}
            <div className="relative">
              <label htmlFor="contact-email" className="field-label">Email *</label>
              <input
                id="contact-email"
                type="email"
                {...register("email")}
                aria-invalid={!!errors.email}
                className={inputClassName}
                placeholder="ejemplo@correo.com"
                disabled={isSubmitting}
              />
              {errors.email && <p className={errorClassName}>{errors.email.message}</p>}
            </div>

            {/* Phone */}
            <div className="relative">
              <label htmlFor="contact-phone" className="field-label">Teléfono *</label>
              <input
                id="contact-phone"
                type="tel"
                {...register("phone")}
                aria-invalid={!!errors.phone}
                className={inputClassName}
                placeholder="+54 9 11 0000-0000"
                disabled={isSubmitting}
              />
              {errors.phone && <p className={errorClassName}>{errors.phone.message}</p>}
            </div>

            {/* Subject */}
            <div className="relative">
              <label htmlFor="contact-subject" className="field-label">Asunto *</label>
              <div className="relative">
                <select
                  id="contact-subject"
                  {...register("subject")}
                  aria-invalid={!!errors.subject}
                  className={`${inputClassName} cursor-pointer appearance-none pr-10`}
                  disabled={isSubmitting}
                >
                  <option value="" disabled>Seleccione un asunto</option>
                  <option value="Comprar Propiedad">Comprar Propiedad</option>
                  <option value="Vender Propiedad">Vender Propiedad</option>
                  <option value="Alquilar Propiedad">Alquilar Propiedad</option>
                  <option value="Tasación">Tasación</option>
                  <option value="Consultas Generales">Consultas Generales</option>
                </select>
                {/* Custom select arrow icon */}
                <ChevronDown
                  size={16}
                  strokeWidth={1.5}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-faint"
                />
              </div>
              {errors.subject && <p className={errorClassName}>{errors.subject.message}</p>}
            </div>
          </div>

          {/* Message */}
          <div className="relative">
            <label htmlFor="contact-message" className="field-label">Mensaje *</label>
            <textarea
              id="contact-message"
              {...register("message")}
              aria-invalid={!!errors.message}
              className={`${inputClassName} min-h-[140px] resize-y`}
              placeholder="¿En qué podemos ayudarle?"
              disabled={isSubmitting}
            ></textarea>
            {errors.message && <p className={errorClassName}>{errors.message.message}</p>}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end border-t border-line pt-8">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary group w-full sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} strokeWidth={1.5} className="animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  Enviar Mensaje
                  <Send
                    size={15}
                    strokeWidth={1.5}
                    className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
