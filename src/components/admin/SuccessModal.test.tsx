import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { buildProperty } from '@/test/factories'
import SuccessModal from './SuccessModal'

function setup({ isOpen = true } = {}) {
  const property = buildProperty()
  const props = {
    isOpen,
    onClose: vi.fn(),
    title: property.title,
    message: property.description,
  }
  const user = userEvent.setup()
  const view = render(<SuccessModal {...props} />)
  return { ...props, user, view }
}

describe('SuccessModal', () => {
  it('renders nothing while closed', () => {
    const { title, message } = setup({ isOpen: false })

    expect(screen.queryByText(title)).not.toBeInTheDocument()
    expect(screen.queryByText(message)).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows the given title as heading and the given message', () => {
    const { title, message } = setup()

    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    expect(screen.getByText(message)).toBeInTheDocument()
  })

  it('closes when the user acknowledges it', async () => {
    const { user, onClose } = setup()

    await user.click(screen.getByRole('button', { name: 'Entendido' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes from the icon button', async () => {
    const { user, onClose } = setup()
    // The close icon button has no accessible name; it is the only unnamed button.
    await user.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('removes its content when it is closed by the parent', async () => {
    const { view, onClose, title, message } = setup()

    view.rerender(<SuccessModal isOpen={false} onClose={onClose} title={title} message={message} />)

    await waitFor(() => expect(screen.queryByText(message)).not.toBeInTheDocument())
  })
})
