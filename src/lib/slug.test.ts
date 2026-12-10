import { describe, expect, it } from 'vitest'
import { slugify } from './slug'

const URL_SAFE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

describe('slugify', () => {
  it('folds accented letters and ñ to their base letter instead of dropping them', () => {
    expect(slugify('Departamento céntrico en Ñuñoa')).toBe('departamento-centrico-en-nunoa')
  })

  it('produces a URL-safe slug from titles with punctuation, symbols and repeated spacing', () => {
    const titles = [
      'Casa   con pileta & quincho!!',
      '  Lote 20x40 — Barrio cerrado (oportunidad)  ',
      'PH al frente / 3 amb. / USD 120.000',
      'prueba.com',
    ]
    for (const title of titles) {
      expect(slugify(title)).toMatch(URL_SAFE)
    }
  })

  it('never leaves leading, trailing or consecutive separators', () => {
    const slug = slugify('--- Casa __ en   venta ---')
    expect(slug.startsWith('-')).toBe(false)
    expect(slug.endsWith('-')).toBe(false)
    expect(slug).not.toContain('--')
  })

  it('is idempotent: slugifying a slug returns the same slug', () => {
    const once = slugify('Dúplex con vista al río, Tigre')
    expect(slugify(once)).toBe(once)
  })

  it('returns an empty string when the input has no slug-able characters', () => {
    expect(slugify('¡¿!?')).toBe('')
  })
})
