import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { buildSettings } from '@/test/factories'
import { renderWithSettings } from '@/test/render'
import { CONTACT_INTERESTS } from '@/lib/whatsapp'
import ContactForm from './ContactForm'

let openWindow: MockInstance<typeof window.open>

beforeEach(() => {
  openWindow = vi.spyOn(window, 'open').mockImplementation(() => null)
})

afterEach(() => {
  openWindow.mockRestore()
})

function setup(settings = buildSettings()) {
  const user = userEvent.setup()
  renderWithSettings(<ContactForm />, settings)

  const form = {
    user,
    settings,
    name: () => screen.getByLabelText(/^Nombre/),
    interest: () => screen.getByRole('combobox', { name: /Qué está buscando/ }),
    message: () => screen.getByLabelText(/^Mensaje/),
    submit: () => user.click(screen.getByRole('button', { name: 'Enviar por WhatsApp' })),
    chooseInterest: async (interest: string) => {
      await user.click(form.interest())
      await user.click(screen.getByRole('option', { name: interest }))
    },
    /** The WhatsApp URL the form tried to open, parsed. */
    opened: () => {
      expect(openWindow).toHaveBeenCalledTimes(1)
      const [url, target] = openWindow.mock.calls[0]
      return { url: new URL(String(url)), target, text: new URL(String(url)).searchParams.get('text') ?? '' }
    },
  }
  return form
}

describe('ContactForm (WhatsApp)', () => {
  it('asks for the name and what the person is looking for, without opening WhatsApp', async () => {
    const form = setup()

    await form.submit()

    expect(await screen.findByText('Ingrese su nombre')).toBeInTheDocument()
    expect(screen.getByText('Seleccione qué está buscando')).toBeInTheDocument()
    expect(openWindow).not.toHaveBeenCalled()
  })

  it('rejects a name made only of spaces', async () => {
    const form = setup()
    await form.user.type(form.name(), '   ')
    await form.chooseInterest(CONTACT_INTERESTS[0])

    await form.submit()

    expect(await screen.findByText('Ingrese su nombre')).toBeInTheDocument()
    expect(openWindow).not.toHaveBeenCalled()
  })

  it('opens the configured WhatsApp number in a new tab with the name and interest already written', async () => {
    const settings = buildSettings({ whatsapp: { number: '+54 9 11 2345-6789' } })
    const form = setup(settings)
    const interest = CONTACT_INTERESTS[2]

    await form.user.type(form.name(), 'Lucía Fernández')
    await form.chooseInterest(interest)
    await form.submit()

    const opened = form.opened()
    expect(opened.url.hostname).toBe('wa.me')
    expect(opened.url.pathname).toBe('/5491123456789')
    expect(opened.target).toBe('_blank')
    expect(opened.text).toContain('Lucía Fernández')
    expect(opened.text).toContain(interest)
  })

  it('does not require a message, and includes it when one is written', async () => {
    const form = setup()
    const message = 'Busco un PH de 3 ambientes con patio en zona norte.'

    await form.user.type(form.name(), 'Martín')
    await form.chooseInterest(CONTACT_INTERESTS[0])
    await form.user.type(form.message(), message)
    await form.submit()

    expect(form.opened().text).toContain(message)
  })

  it('shows a confirmation with a link to reopen the same WhatsApp conversation', async () => {
    const form = setup()
    await form.user.type(form.name(), 'Martín')
    await form.chooseInterest(CONTACT_INTERESTS[3])
    await form.submit()

    const link = await screen.findByRole('link', { name: /Abrir WhatsApp/ })
    expect(link).toHaveAttribute('href', String(form.opened().url))
    expect(link).toHaveAttribute('target', '_blank')
    expect(screen.queryByRole('button', { name: 'Enviar por WhatsApp' })).not.toBeInTheDocument()
  })

  it('lets the person write another request starting from an empty form', async () => {
    const form = setup()
    await form.user.type(form.name(), 'Martín')
    await form.chooseInterest(CONTACT_INTERESTS[1])
    await form.submit()

    await form.user.click(await screen.findByRole('button', { name: 'Escribir otra consulta' }))

    await waitFor(() => expect(form.name()).toHaveValue(''))
    expect(form.interest()).toHaveTextContent('Seleccione una opción')
    expect(form.message()).toHaveValue('')
  })

  it('does not ask for an email address anymore', () => {
    setup()
    expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: /email/i })).not.toBeInTheDocument()
  })
})
