import { describe, expect, it } from 'vitest'
import { buildContactMessage, buildWhatsAppUrl, CONTACT_INTERESTS } from './whatsapp'

const decodeText = (url: string) => new URL(url).searchParams.get('text')

describe('buildWhatsAppUrl', () => {
  it('keeps only the digits of the configured number, as wa.me requires', () => {
    const formats = ['+54 9 11 2345-6789', '54 9 (11) 2345 6789', '5491123456789']
    for (const number of formats) {
      expect(new URL(buildWhatsAppUrl(number, 'Hola')).pathname).toBe('/5491123456789')
    }
  })

  it('carries the message intact, including accents, line breaks and symbols', () => {
    const message = 'Hola, soy Ñandú.\nBusco: casa & jardín #2 — ¿precio?'
    expect(decodeText(buildWhatsAppUrl('5491123456789', message))).toBe(message)
  })

  it('percent-encodes spaces instead of using "+", which some WhatsApp clients show literally', () => {
    const url = buildWhatsAppUrl('5491123456789', 'Hola soy Lucía')
    expect(url).toContain('%20')
    expect(url).not.toContain('+')
  })

  it('opens WhatsApp without a prefilled text when the message is empty', () => {
    expect(new URL(buildWhatsAppUrl('5491123456789', '')).search).toBe('')
  })
})

describe('buildContactMessage', () => {
  const interest = CONTACT_INTERESTS[1]

  it('includes the name, what the person is looking for and their message, each on its own line', () => {
    const text = buildContactMessage({ name: 'Lucía Fernández', interest, message: 'Busco 3 ambientes cerca del centro.' })
    const lines = text.split('\n')

    expect(lines).toContainEqual(expect.stringContaining('Lucía Fernández'))
    expect(lines).toContainEqual(expect.stringContaining(interest))
    expect(lines).toContainEqual(expect.stringContaining('Busco 3 ambientes cerca del centro.'))
  })

  it('omits the message line when no message was written', () => {
    const withoutMessage = buildContactMessage({ name: 'Lucía', interest, message: '   ' })
    const withMessage = buildContactMessage({ name: 'Lucía', interest, message: 'Hola' })

    expect(withoutMessage.split('\n').length).toBe(withMessage.split('\n').length - 1)
  })

  it('trims the values the person typed', () => {
    const text = buildContactMessage({ name: '  Lucía  ', interest, message: '  Hola  ' })
    expect(text).not.toMatch(/ {2}/)
  })

  it('identifies the message as coming from the website so the agent knows its origin', () => {
    const fromWeb = buildContactMessage({ name: 'Lucía', interest, message: '' })
    expect(fromWeb.toLowerCase()).toContain('web')
  })
})
