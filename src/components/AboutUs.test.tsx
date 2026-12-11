import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithSettings } from '@/test/render'
import AboutUs from './AboutUs'
import { DEFAULT_REVEAL_DURATION } from './motion/ImageReveal'

describe('AboutUs', () => {
  it('opens the brand box more slowly than regular media reveals', () => {
    const { container } = renderWithSettings(<AboutUs />)

    const box = container.querySelector('#nosotros [data-reveal-duration]')
    expect(Number(box?.getAttribute('data-reveal-duration'))).toBeGreaterThan(DEFAULT_REVEAL_DURATION)
  })

  it('shows the brand name next to the house inside the box', () => {
    const { container } = renderWithSettings(<AboutUs />)

    const box = container.querySelector('#nosotros [data-reveal-duration]')
    expect(box).toContainElement(screen.getByText('J.MARTIN AMAYA'))
  })
})
