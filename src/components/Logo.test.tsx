import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { buildSettings } from '@/test/factories'
import { renderWithSettings } from '@/test/render'
import Logo from './Logo'

const FALLBACK_TITLE = 'M.P. N° 4022'
const VARIANTS = ['horizontal', 'stacked'] as const

describe('Logo', () => {
  it.each(VARIANTS)('shows the configured professional title (%s variant)', (variant) => {
    const { settings } = renderWithSettings(<Logo variant={variant} />)

    expect(screen.getByText(settings.about.professional_title)).toBeInTheDocument()
    expect(screen.queryByText(FALLBACK_TITLE)).not.toBeInTheDocument()
  })

  it.each(VARIANTS)('falls back to the registered licence when the title is empty (%s variant)', (variant) => {
    renderWithSettings(<Logo variant={variant} />, buildSettings({ about: { professional_title: '' } }))

    expect(screen.getByText(FALLBACK_TITLE)).toBeInTheDocument()
  })

  it('always shows the brand wordmark', () => {
    renderWithSettings(<Logo />)

    expect(screen.getByText('J.MARTIN AMAYA')).toBeInTheDocument()
  })
})
