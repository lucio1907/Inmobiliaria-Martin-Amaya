import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ImageReveal, { DEFAULT_REVEAL_DURATION } from './ImageReveal'

describe('ImageReveal', () => {
  it('uses the default curtain duration when none is given', () => {
    const { container } = render(<ImageReveal>content</ImageReveal>)

    expect(container.querySelector('[data-reveal-duration]')).toHaveAttribute(
      'data-reveal-duration',
      String(DEFAULT_REVEAL_DURATION),
    )
  })

  it('opens the curtain over the requested duration', () => {
    const duration = DEFAULT_REVEAL_DURATION + 1
    const { container } = render(<ImageReveal duration={duration}>content</ImageReveal>)

    expect(container.querySelector('[data-reveal-duration]')).toHaveAttribute('data-reveal-duration', String(duration))
  })

  it('renders its content', () => {
    render(<ImageReveal>media content</ImageReveal>)

    expect(screen.getByText('media content')).toBeInTheDocument()
  })
})
