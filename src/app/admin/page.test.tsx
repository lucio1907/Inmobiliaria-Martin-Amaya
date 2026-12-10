import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildProperty } from '@/test/factories'
import type { Property } from '@/types/property'
import AdminDashboard from './page'

const actions = vi.hoisted(() => ({
  getProperties: vi.fn(),
  deleteProperty: vi.fn(),
}))

vi.mock('@/app/actions/properties', () => actions)

/** Simulates the server: the list reflects what is stored, and deletes only succeed when configured to. */
function serveProperties(initial: Property[]) {
  let stored = [...initial]
  actions.getProperties.mockImplementation(async () => stored)
  return {
    remove: (id: string) => {
      stored = stored.filter((property) => property.id !== id)
    },
  }
}

async function deleteFromList(title: string) {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: `Eliminar ${title}` }))
  await user.click(await screen.findByRole('button', { name: 'Confirmar Borrado' }))
}

describe('Admin dashboard: deleting a property', () => {
  beforeEach(() => {
    actions.getProperties.mockReset()
    actions.deleteProperty.mockReset()
  })

  it('removes the property from the list when the delete succeeds', async () => {
    const [kept, removed] = [buildProperty(), buildProperty()]
    const server = serveProperties([kept, removed])
    actions.deleteProperty.mockImplementation(async (id: string) => {
      server.remove(id)
      return { success: true }
    })
    render(<AdminDashboard />)

    await deleteFromList(removed.title)

    expect(actions.deleteProperty).toHaveBeenCalledWith(removed.id)
    await waitFor(() => expect(screen.queryByText(removed.title)).not.toBeInTheDocument())
    expect(screen.getByText(kept.title)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps the property listed and explains the error when some images could not be deleted', async () => {
    const property = buildProperty()
    serveProperties([property])
    const failedImages = 2
    actions.deleteProperty.mockResolvedValue({ success: false, reason: 'image-delete-failed', failedImages })
    render(<AdminDashboard />)

    await deleteFromList(property.title)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(property.title)
    expect(alert).toHaveTextContent(String(failedImages))
    expect(screen.getByRole('button', { name: `Eliminar ${property.title}` })).toBeInTheDocument()
  })

  it('uses singular wording when a single image failed', async () => {
    const property = buildProperty()
    serveProperties([property])
    actions.deleteProperty.mockResolvedValue({ success: false, reason: 'image-delete-failed', failedImages: 1 })
    render(<AdminDashboard />)

    await deleteFromList(property.title)

    expect(await screen.findByRole('alert')).toHaveTextContent(/falló 1 imagen\b/)
  })

  it('refreshes the list after a failed delete, showing the images that are left', async () => {
    const [deletedImage, remainingImage] = ['inmobiliaria/a', 'inmobiliaria/b'].map(
      (publicId) => `https://res.cloudinary.com/demo/image/upload/${publicId}.jpg`,
    )
    const property = buildProperty({ images: [deletedImage, remainingImage] })
    serveProperties([property])
    actions.deleteProperty.mockImplementation(async () => {
      // The server removed the image it could delete and kept the property
      actions.getProperties.mockResolvedValue([{ ...property, images: [remainingImage] }])
      return { success: false, reason: 'image-delete-failed', failedImages: 1 }
    })
    render(<AdminDashboard />)
    // The thumbnail is decorative (empty alt, the title sits next to it), so it has no img role
    const thumbnail = () => document.querySelector('tbody img')
    await waitFor(() => expect(thumbnail()).toHaveAttribute('src', deletedImage))

    await deleteFromList(property.title)

    await waitFor(() => expect(thumbnail()).toHaveAttribute('src', remainingImage))
  })

  it('shows a generic error when the delete fails for another reason', async () => {
    const property = buildProperty()
    serveProperties([property])
    actions.deleteProperty.mockResolvedValue({ success: false, error: 'Failed to delete property' })
    render(<AdminDashboard />)

    await deleteFromList(property.title)

    expect(await screen.findByRole('alert')).toHaveTextContent(property.title)
  })

  it('lets the admin dismiss the error', async () => {
    const property = buildProperty()
    serveProperties([property])
    actions.deleteProperty.mockResolvedValue({ success: false, reason: 'image-delete-failed', failedImages: 1 })
    render(<AdminDashboard />)
    await deleteFromList(property.title)

    await userEvent.setup().click(within(await screen.findByRole('alert')).getByRole('button', { name: 'Cerrar aviso' }))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
