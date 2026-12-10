import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { buildProperty } from '@/test/factories'
import DeleteModal from './DeleteModal'

function setup({ isOpen = true } = {}) {
  const props = { isOpen, onClose: vi.fn(), onConfirm: vi.fn(), title: buildProperty().title }
  const user = userEvent.setup()
  const view = render(<DeleteModal {...props} />)
  return { ...props, user, view }
}

describe('DeleteModal', () => {
  it('renders nothing while closed', () => {
    setup({ isOpen: false })

    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('asks for confirmation naming the property that will be deleted', () => {
    const { title } = setup()

    expect(screen.getByRole('heading', { name: '¿Eliminar propiedad?' })).toBeInTheDocument()
    expect(screen.getByText(title)).toBeInTheDocument()
  })

  it('confirms the deletion and then closes', async () => {
    const { user, onConfirm, onClose } = setup()

    await user.click(screen.getByRole('button', { name: 'Confirmar Borrado' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onConfirm.mock.invocationCallOrder[0]).toBeLessThan(onClose.mock.invocationCallOrder[0])
  })

  it('cancels without confirming', async () => {
    const { user, onConfirm, onClose } = setup()

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('closes from the icon button without confirming', async () => {
    const { user, onConfirm, onClose } = setup()
    // The close icon button has no accessible name; it is the only unnamed button.
    await user.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('removes the dialog content when it is closed by the parent', async () => {
    const { view, onClose, onConfirm, title } = setup()

    view.rerender(<DeleteModal isOpen={false} onClose={onClose} onConfirm={onConfirm} title={title} />)

    await waitFor(() => expect(screen.queryByText(title)).not.toBeInTheDocument())
  })
})
