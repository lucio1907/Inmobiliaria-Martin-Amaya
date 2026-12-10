import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithSettings } from '@/test/render'
import Navbar from './Navbar'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/',
}))

/** Home sections the navbar must reach, by visible label → href. */
const SECTION_LINKS: [label: string, href: string][] = [
  ['Inicio', '/'],
  ['Propiedades Destacadas', '/#propiedades'],
  ['Servicios', '/#servicios'],
  ['Nosotros', '/#nosotros'],
  ['Contacto', '/#contacto'],
]

function setup() {
  const user = userEvent.setup()
  const view = renderWithSettings(<Navbar />)
  const toggle = screen.getByRole('button', { name: 'Toggle menu' })
  return { user, toggle, view }
}

const scrollLocked = () => ({
  body: document.body.style.overflow,
  html: document.documentElement.style.overflow,
})

describe('Navbar', () => {
  afterEach(() => {
    document.body.style.overflow = ''
    document.documentElement.style.overflow = ''
  })

  it.each(SECTION_LINKS)('links "%s" to %s', (label, href) => {
    setup()

    expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', href)
  })

  it('starts with the mobile menu closed and the page scrollable', () => {
    const { toggle } = setup()

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(scrollLocked()).toEqual({ body: '', html: '' })
  })

  it('opens the mobile menu with every section link and locks page scroll', async () => {
    const { user, toggle } = setup()

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(scrollLocked()).toEqual({ body: 'hidden', html: 'hidden' })
    // Desktop and mobile menus now both expose each section
    for (const [label, href] of SECTION_LINKS) {
      const links = screen.getAllByRole('link', { name: new RegExp(`${label}$`) })
      expect(links.length).toBeGreaterThanOrEqual(2)
      for (const link of links) expect(link).toHaveAttribute('href', href)
    }
  })

  it('closes the mobile menu with the toggle and restores page scroll', async () => {
    const { user, toggle } = setup()

    await user.click(toggle)
    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(scrollLocked()).toEqual({ body: '', html: '' })
  })

  it('closes the mobile menu after choosing a section', async () => {
    const { user, toggle } = setup()
    await user.click(toggle)
    const [label] = SECTION_LINKS[2]
    const mobileLinks = screen.getAllByRole('link', { name: new RegExp(`${label}$`) })
    const mobileLink = mobileLinks[mobileLinks.length - 1]

    await user.click(mobileLink)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(scrollLocked()).toEqual({ body: '', html: '' })
    await waitFor(() => expect(screen.getAllByRole('link', { name: new RegExp(`${label}$`) })).toHaveLength(1))
  })

  it('restores page scroll if it unmounts while the menu is open', async () => {
    const { user, toggle, view } = setup()
    await user.click(toggle)

    view.unmount()

    expect(scrollLocked()).toEqual({ body: '', html: '' })
  })

  it('shows the brand logo with the configured professional title', () => {
    const { view } = setup()

    const home = screen.getAllByRole('link').find((link) => within(link).queryByText('J.MARTIN AMAYA'))
    expect(home).toHaveAttribute('href', '/')
    expect(within(home!).getByText(view.settings.about.professional_title)).toBeInTheDocument()
  })
})
