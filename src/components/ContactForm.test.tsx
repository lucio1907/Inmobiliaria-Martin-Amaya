import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildSettings } from '@/test/factories'
import ContactForm from './ContactForm'

const SUBMIT_DELAY_MS = 1500
const SUCCESS_VISIBLE_MS = 5000
const SUCCESS_TITLE = '¡Mensaje Enviado!'

type Field = 'fullName' | 'email' | 'phone' | 'subject' | 'message'

const LABELS: Record<Field, string> = {
  fullName: 'Nombre Completo *',
  email: 'Email *',
  phone: 'Teléfono *',
  subject: 'Asunto *',
  message: 'Mensaje *',
}

const SUBJECTS = ['Comprar Propiedad', 'Vender Propiedad', 'Alquilar Propiedad', 'Tasación', 'Consultas Generales']

/** Error messages share text with the subject placeholder option, so options are ignored. */
const findError = (message: string) => screen.findByText(message, { ignore: 'script, style, option' })

/** A valid submission built from distinct contact data on every call. */
function validValues(): Record<Field, string> {
  const { contact } = buildSettings()
  return {
    fullName: contact.office,
    email: contact.email,
    phone: contact.phone,
    subject: SUBJECTS[contact.email.length % SUBJECTS.length],
    message: `Quisiera coordinar una visita. ${contact.schedule}`,
  }
}

function setup() {
  const user = userEvent.setup()
  render(<ContactForm />)
  const field = (name: Field) => screen.getByLabelText(LABELS[name])
  const fill = async (values: Partial<Record<Field, string>>) => {
    for (const [name, value] of Object.entries(values) as [Field, string][]) {
      if (name === 'subject') {
        if (value) await user.selectOptions(field(name), value)
      } else if (value) {
        await user.type(field(name), value)
      }
    }
  }
  const submit = () => user.click(screen.getByRole('button', { name: /Enviar Mensaje/ }))
  return { user, field, fill, submit }
}

describe('ContactForm', () => {
  beforeEach(() => {
    // The simulated submit logs the payload; keep the output clean.
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it.each<[Field, string, string]>([
    ['fullName', 'Al', 'El nombre debe tener al menos 3 caracteres'],
    // Accepted by the browser's type=email check but rejected by the schema (no TLD)
    ['email', 'contacto@inmobiliaria', 'Ingrese un email válido'],
    ['phone', '1234567', 'Ingrese un teléfono válido'],
    ['subject', '', 'Seleccione un asunto'],
    ['message', 'Hola, ok', 'El mensaje debe tener al menos 10 caracteres'],
  ])('rejects an invalid %s with its own message and does not send', async (name, invalid, message) => {
    const { field, fill, submit } = setup()

    await fill({ ...validValues(), [name]: invalid })
    await submit()

    expect(await findError(message)).toBeInTheDocument()
    expect(field(name)).toHaveAttribute('aria-invalid', 'true')
    for (const other of Object.keys(LABELS) as Field[]) {
      if (other !== name) expect(field(other)).toHaveAttribute('aria-invalid', 'false')
    }
    // A valid submit would lock the button immediately; an invalid one leaves it ready
    expect(screen.getByRole('button', { name: /Enviar Mensaje/ })).toBeEnabled()
    expect(screen.queryByText(SUCCESS_TITLE)).not.toBeInTheDocument()
  })

  it('shows every rule message when submitted empty', async () => {
    const { submit } = setup()

    await submit()

    for (const message of [
      'El nombre debe tener al menos 3 caracteres',
      'Ingrese un email válido',
      'Ingrese un teléfono válido',
      'Seleccione un asunto',
      'El mensaje debe tener al menos 10 caracteres',
    ]) {
      expect(await findError(message)).toBeInTheDocument()
    }
  })

  it('accepts values exactly at each minimum length', async () => {
    const { fill, submit } = setup()

    await fill({ ...validValues(), fullName: 'Ana', phone: '12345678', message: 'Consulta!!' })
    await submit()

    expect(screen.getByRole('button', { name: /Enviando/ })).toBeDisabled()
  })

  it('locks the form while sending, then confirms and resets the fields', async () => {
    const { field, fill } = setup()
    await fill(validValues())

    // The submit is simulated with a timeout: take control of the clock from here on.
    // user-event is not used under fake timers because Testing Library's async wrapper
    // waits on a real setTimeout(0), which would never fire.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    fireEvent.click(screen.getByRole('button', { name: /Enviar Mensaje/ }))
    // Let the async schema validation settle without moving the clock
    await act(() => vi.advanceTimersByTimeAsync(0))

    expect(screen.getByRole('button', { name: /Enviando/ })).toBeDisabled()
    for (const name of Object.keys(LABELS) as Field[]) expect(field(name)).toBeDisabled()
    await act(() => vi.advanceTimersByTimeAsync(SUBMIT_DELAY_MS - 1))
    expect(screen.queryByText(SUCCESS_TITLE)).not.toBeInTheDocument()

    await act(() => vi.advanceTimersByTimeAsync(1))
    expect(screen.getByText(SUCCESS_TITLE)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Enviar Mensaje/ })).not.toBeInTheDocument()

    // The confirmation hides after a while and a blank, enabled form is back
    await act(() => vi.advanceTimersByTimeAsync(SUCCESS_VISIBLE_MS - 1))
    expect(screen.getByText(SUCCESS_TITLE)).toBeInTheDocument()
    await act(() => vi.advanceTimersByTimeAsync(1))
    expect(screen.queryByText(SUCCESS_TITLE)).not.toBeInTheDocument()
    for (const name of Object.keys(LABELS) as Field[]) {
      expect(field(name)).toHaveValue('')
      expect(field(name)).toBeEnabled()
    }
  })
})
