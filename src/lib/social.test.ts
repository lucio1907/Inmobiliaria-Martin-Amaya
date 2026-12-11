import { describe, expect, it } from 'vitest'
import { isProfileUrl } from './social'

describe('isProfileUrl', () => {
  it.each([
    'https://instagram.com/inmobiliaria',
    'https://www.tiktok.com/@inmobiliaria',
    'https://linkedin.com/company/inmobiliaria/',
    '  https://facebook.com/inmobiliaria  ',
  ])('accepts a link to a profile: %s', (url) => {
    expect(isProfileUrl(url)).toBe(true)
  })

  it.each([
    ['empty', ''],
    ['blank', '   '],
    ['missing', undefined],
    ['network home page', 'https://tiktok.com'],
    ['network home page with slash', 'https://www.instagram.com/'],
    ['not a URL', 'inmobiliaria'],
    ['not a web link', 'javascript:alert(1)'],
  ])('rejects a value that leads to no profile (%s)', (_, value) => {
    expect(isProfileUrl(value)).toBe(false)
  })
})
