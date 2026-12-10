import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { buildProperty } from '@/test/factories'
import type { Property } from '@/types/property'
import PropertyCard from './PropertyCard'

const groupedPrice = (price: number) => new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(price)
const currencyPrice = (property: Property) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: property.currency, maximumFractionDigits: 0 }).format(
    property.price,
  )

function renderCard(property: Property) {
  render(<PropertyCard property={property} />)
  return property
}

describe('PropertyCard', () => {
  it('links every entry point to the property detail page by slug', () => {
    const property = renderCard(buildProperty())

    const links = screen.getAllByRole('link')
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      expect(link).toHaveAttribute('href', `/propiedades/${property.slug}`)
    }
  })

  it('shows the title as a heading', () => {
    const property = renderCard(buildProperty())

    expect(screen.getByRole('heading', { name: property.title })).toBeInTheDocument()
  })

  it('names the call-to-action link with the title and the price in its currency', () => {
    const property = renderCard(buildProperty({ currency: 'ARS' }))

    expect(screen.getByRole('link', { name: `${property.title} — ${currencyPrice(property)}` })).toBeInTheDocument()
  })

  it.each([12_500_000, 1_234_567.89, 999])('shows the price %d grouped with es-AR formatting and no decimals', (price) => {
    const property = renderCard(buildProperty({ price }))

    expect(screen.getByText(groupedPrice(price))).toBeInTheDocument()
    expect(screen.getByText(property.currency)).toBeInTheDocument()
  })

  it.each<Property['operation']>(['Venta', 'Alquiler'])('shows the "%s" operation badge', (operation) => {
    renderCard(buildProperty({ operation }))

    expect(screen.getByText(operation)).toBeInTheDocument()
  })

  it('shows the "Destacada" badge only for featured properties', () => {
    const { unmount } = render(<PropertyCard property={buildProperty({ featured: true })} />)
    expect(screen.getByText('Destacada')).toBeInTheDocument()
    unmount()

    render(<PropertyCard property={buildProperty({ featured: false })} />)
    expect(screen.queryByText('Destacada')).not.toBeInTheDocument()
  })

  it('uses the first image as cover, described by the title', () => {
    const images = ['https://res.cloudinary.example/cover.jpg', 'https://res.cloudinary.example/second.jpg']
    const property = renderCard(buildProperty({ images }))

    const cover = screen.getByRole('img', { name: property.title })
    expect(cover).toHaveAttribute('src', images[0])
    expect(screen.queryByText('Sin imagen')).not.toBeInTheDocument()
  })

  it('falls back to "Sin imagen" when the property has no images', () => {
    renderCard(buildProperty({ images: [] }))

    expect(screen.getByText('Sin imagen')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('shows address and city together, or only the city when the address is empty', () => {
    const withAddress = buildProperty()
    const { unmount } = render(<PropertyCard property={withAddress} />)
    expect(screen.getByText(`${withAddress.location.address}, ${withAddress.location.city}`)).toBeInTheDocument()
    unmount()

    const cityOnly = buildProperty({ location: { address: '' } })
    render(<PropertyCard property={cityOnly} />)
    expect(screen.getByText(cityOnly.location.city)).toBeInTheDocument()
  })

  it('lists rooms, bathrooms and total surface from the property features', () => {
    const property = renderCard(buildProperty())
    const list = screen.getByRole('list')

    const items = within(list).getAllByRole('listitem').map((item) => item.textContent)
    expect(items).toEqual([
      `${property.features.rooms} Amb.`,
      `${property.features.bathrooms} Baños`,
      `${property.features.m2_total} m²`,
    ])
  })
})
