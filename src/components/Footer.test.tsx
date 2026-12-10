import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { buildSettings } from '@/test/factories'
import { renderWithSettings } from '@/test/render'
import Footer from './Footer'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/',
}))

const SOCIAL = [
  ['Instagram', 'instagram'],
  ['Facebook', 'facebook'],
  ['TikTok', 'tiktok'],
  ['LinkedIn', 'linkedin'],
] as const

describe('Footer', () => {
  it.each(SOCIAL)('links %s to the configured profile in a new tab', (label, key) => {
    const { settings } = renderWithSettings(<Footer />)

    const link = screen.getByRole('link', { name: label })
    expect(link).toHaveAttribute('href', settings.social[key])
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
  })

  it.each(SOCIAL)('keeps a working %s link when the profile is not configured', (label, key) => {
    renderWithSettings(<Footer />, buildSettings({ social: { [key]: '' } }))

    expect(screen.getByRole('link', { name: label }).getAttribute('href')).toMatch(/^https:\/\//)
  })

  it('opens WhatsApp with the configured number and shows the configured phone', () => {
    const { settings } = renderWithSettings(<Footer />)

    const link = screen.getByRole('link', { name: settings.contact.phone })
    expect(link).toHaveAttribute('href', `https://wa.me/${settings.whatsapp.number}`)
  })

  it('writes to the configured email through a mailto: link', () => {
    const { settings } = renderWithSettings(<Footer />)

    const link = screen.getByRole('link', { name: settings.contact.email })
    expect(link).toHaveAttribute('href', `mailto:${settings.contact.email}`)
  })

  it('shows the configured office, address and summary', () => {
    const { settings } = renderWithSettings(<Footer />)

    expect(screen.getByText(settings.contact.office, { exact: false })).toBeInTheDocument()
    expect(screen.getByText(settings.contact.address, { exact: false })).toBeInTheDocument()
    expect(screen.getByText(settings.about.summary)).toBeInTheDocument()
  })

  it('shows the current year in the copyright line', () => {
    renderWithSettings(<Footer />)

    expect(screen.getByText(new RegExp(`©\\s*${new Date().getFullYear()}`))).toBeInTheDocument()
  })

  it('scrolls back to the top from "Volver arriba"', async () => {
    const user = userEvent.setup()
    const scrollTo = vi.spyOn(window, 'scrollTo')
    renderWithSettings(<Footer />)

    await user.click(screen.getByRole('button', { name: 'Volver arriba' }))

    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }))
  })
})
