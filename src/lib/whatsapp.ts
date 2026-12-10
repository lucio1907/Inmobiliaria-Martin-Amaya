/** What a visitor can be looking for when they contact the agency. */
export const CONTACT_INTERESTS = [
  'Comprar Propiedad',
  'Vender Propiedad',
  'Alquilar Propiedad',
  'Tasación',
  'Consultas Generales',
] as const

export type ContactInterest = (typeof CONTACT_INTERESTS)[number]

/** wa.me link for the given number (any formatting) with an optional prefilled message. */
export function buildWhatsAppUrl(number: string, message: string): string {
  const base = `https://wa.me/${number.replace(/\D/g, '')}`
  // encodeURIComponent uses %20 for spaces; URLSearchParams would use "+", shown literally by some clients
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

/** Prefilled WhatsApp text for a website contact request. */
export function buildContactMessage({
  name,
  interest,
  message,
}: {
  name: string
  interest: ContactInterest
  message: string
}): string {
  const lines = [
    '*Consulta desde la web*',
    `Nombre: ${name.trim()}`,
    `Busca: ${interest}`,
  ]
  if (message.trim()) lines.push(`Mensaje: ${message.trim()}`)
  return lines.join('\n')
}
