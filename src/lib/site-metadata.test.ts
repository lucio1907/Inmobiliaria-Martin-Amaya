import { describe, expect, it } from 'vitest'
import { siteMetadata } from './site-metadata'

describe('siteMetadata', () => {
  const title = String(siteMetadata.title)

  it('names the agency in the browser tab', () => {
    expect(title).toMatch(/amaya/i)
  })

  it('does not advertise luxury properties in the browser tab', () => {
    expect(title).not.toMatch(/lujo/i)
  })
})
