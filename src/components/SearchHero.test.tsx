import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SearchHero from './SearchHero'

const push = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, back: vi.fn(), refresh: vi.fn() }),
}))

/** Type filters the hero offers: button label → `type` query value (null = no filter). */
const TYPE_FILTERS: [label: string, type: string | null][] = [
  ['Todo', null],
  ['Casas', 'Casa'],
  ['Deptos', 'Depto'],
  ['Lotes', 'Lote'],
]

function setup() {
  const user = userEvent.setup()
  render(<SearchHero />)
  return {
    user,
    input: screen.getByRole('textbox', { name: '¿Qué ubicación buscas?' }),
    searchButton: screen.getByRole('button', { name: 'Buscar' }),
    typeButton: (label: string) => screen.getByRole('button', { name: label }),
  }
}

/** Parses the single URL pushed to the router. */
function pushedUrl() {
  expect(push).toHaveBeenCalledTimes(1)
  return new URL(push.mock.calls[0][0] as string, 'http://localhost')
}

describe('SearchHero', () => {
  beforeEach(() => push.mockReset())

  it('starts with "Todo" pressed and every other type released', () => {
    const { typeButton } = setup()

    for (const [label] of TYPE_FILTERS) {
      expect(typeButton(label)).toHaveAttribute('aria-pressed', label === 'Todo' ? 'true' : 'false')
    }
  })

  it('navigates to the full listing without query params when nothing is filtered', async () => {
    const { user, searchButton } = setup()

    await user.click(searchButton)

    expect(push).toHaveBeenCalledWith('/propiedades')
  })

  it.each(TYPE_FILTERS)('pressing "%s" makes it the only pressed type and filters by %s', async (label, type) => {
    const { user, typeButton, searchButton } = setup()
    // Leave the default first so "Todo" is also exercised as an explicit choice
    await user.click(typeButton(TYPE_FILTERS[1][0]))
    await user.click(typeButton(label))

    for (const [other] of TYPE_FILTERS) {
      expect(typeButton(other)).toHaveAttribute('aria-pressed', String(other === label))
    }

    await user.click(searchButton)
    const url = pushedUrl()
    expect(url.pathname).toBe('/propiedades')
    expect(url.searchParams.get('type')).toBe(type)
  })

  it('sends the typed location trimmed as `q`, combined with the type', async () => {
    const { user, input, typeButton, searchButton } = setup()
    const location = 'Villa Elisa, La Plata'
    const [label, type] = TYPE_FILTERS[3]

    await user.click(typeButton(label))
    await user.type(input, `   ${location}  `)
    await user.click(searchButton)

    const url = pushedUrl()
    expect(url.searchParams.get('type')).toBe(type)
    expect(url.searchParams.get('q')).toBe(location)
  })

  it('omits `q` when the location is only whitespace', async () => {
    const { user, input, searchButton } = setup()

    await user.type(input, '    ')
    await user.click(searchButton)

    expect(pushedUrl().searchParams.has('q')).toBe(false)
  })

  it('submits with Enter from the location input', async () => {
    const { user, input } = setup()
    const location = 'City Bell'

    await user.type(input, `${location}{Enter}`)

    expect(pushedUrl().searchParams.get('q')).toBe(location)
  })

  it('does not navigate while typing other keys', async () => {
    const { user, input } = setup()

    await user.type(input, 'Gonnet')

    expect(push).not.toHaveBeenCalled()
  })
})
