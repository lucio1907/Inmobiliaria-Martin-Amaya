import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithSettings } from '@/test/render'
import SellCta from './SellCta'

describe('SellCta', () => {
  it('invites owners to sell or rent', () => {
    renderWithSettings(<SellCta />)

    expect(screen.getByRole('heading', { name: '¿Buscas vender o alquilar?' })).toBeInTheDocument()
  })

  it('sends the visitor to the contact section', () => {
    renderWithSettings(<SellCta />)

    expect(screen.getByRole('link', { name: /contactar ahora/i })).toHaveAttribute('href', '/#contacto')
  })

  it('shows the brand logo right above the contact button', () => {
    const { settings } = renderWithSettings(<SellCta />)

    const brandName = screen.getByText('J.MARTIN AMAYA')
    const contactLink = screen.getByRole('link', { name: /contactar ahora/i })

    expect(screen.getByText(settings.about.professional_title)).toBeInTheDocument()
    // Same column as the button, and placed before it in reading order
    expect(brandName.closest('[data-cta-actions]')).toBe(contactLink.closest('[data-cta-actions]'))
    expect(brandName.compareDocumentPosition(contactLink) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
