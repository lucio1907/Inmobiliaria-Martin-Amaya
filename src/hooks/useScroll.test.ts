import { act, renderHook } from '@testing-library/react'
import type { MouseEvent } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useScroll } from './useScroll'

const navigation = vi.hoisted(() => ({
  pathname: '/',
  push: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: navigation.push }),
  usePathname: () => navigation.pathname,
}))

/** The fixed header height the scroll target must clear. */
const HEADER_OFFSET = 80
/** Delay before scrolling to a hash present on first load, so the page can render. */
const INITIAL_HASH_DELAY_MS = 500

function clickEvent() {
  return { preventDefault: vi.fn() } as unknown as MouseEvent<HTMLAnchorElement> & {
    preventDefault: ReturnType<typeof vi.fn>
  }
}

/** Adds a section to the page whose top edge sits `top` px below the viewport top. */
function addSection(id: string, top: number) {
  const section = document.createElement('section')
  section.id = id
  section.getBoundingClientRect = () => ({ top }) as DOMRect
  document.body.appendChild(section)
  return section
}

function setScrollY(value: number) {
  Object.defineProperty(window, 'scrollY', { configurable: true, value })
}

function renderOn(pathname: string) {
  navigation.pathname = pathname
  return renderHook(() => useScroll()).result.current
}

let scrollTo: ReturnType<typeof vi.spyOn>
let pushState: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  navigation.push.mockReset()
  window.history.replaceState(null, '', '/')
  setScrollY(0)
  scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  pushState = vi.spyOn(window.history, 'pushState')
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.useRealTimers()
})

describe('handleScrollToSection', () => {
  it('always prevents the default link navigation', () => {
    const paths = ['/contacto', '/', '/#servicios', '/propiedades#destacadas']
    for (const path of paths) {
      const { handleScrollToSection } = renderOn('/')
      const event = clickEvent()
      handleScrollToSection(event, path)
      expect(event.preventDefault).toHaveBeenCalledTimes(1)
    }
  })

  it('navigates with the router to a different page without a hash', () => {
    const { handleScrollToSection } = renderOn('/')

    handleScrollToSection(clickEvent(), '/propiedades')

    expect(navigation.push).toHaveBeenCalledWith('/propiedades')
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('scrolls back to the top instead of navigating when the home link is clicked on the home page', () => {
    const { handleScrollToSection } = renderOn('/')

    handleScrollToSection(clickEvent(), '/')

    expect(navigation.push).not.toHaveBeenCalled()
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('clears a leftover hash from the URL when scrolling back to the top of the home page', () => {
    window.history.replaceState(null, '', '/#servicios')
    const { handleScrollToSection } = renderOn('/')

    handleScrollToSection(clickEvent(), '/')

    expect(pushState).toHaveBeenCalledWith(null, '', '/')
    expect(window.location.hash).toBe('')
  })

  it('leaves the URL alone when scrolling to the top of a home page without a hash', () => {
    const { handleScrollToSection } = renderOn('/')

    handleScrollToSection(clickEvent(), '/')

    expect(pushState).not.toHaveBeenCalled()
  })

  it('does nothing when a non-home link points to the current page', () => {
    const { handleScrollToSection } = renderOn('/propiedades')

    handleScrollToSection(clickEvent(), '/propiedades')

    expect(navigation.push).not.toHaveBeenCalled()
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('smooth-scrolls to a section on the current page, leaving room for the fixed header', () => {
    const sectionTop = 640
    const alreadyScrolled = 1200
    addSection('servicios', sectionTop)
    setScrollY(alreadyScrolled)
    const { handleScrollToSection } = renderOn('/')

    handleScrollToSection(clickEvent(), '/#servicios')

    expect(scrollTo).toHaveBeenCalledWith({
      top: sectionTop + alreadyScrolled - HEADER_OFFSET,
      behavior: 'smooth',
    })
    expect(navigation.push).not.toHaveBeenCalled()
  })

  it('records the section hash in the browser history when scrolling within the page', () => {
    addSection('contacto', 300)
    const { handleScrollToSection } = renderOn('/')

    handleScrollToSection(clickEvent(), '/#contacto')

    expect(pushState).toHaveBeenCalledWith(null, '', '#contacto')
    expect(window.location.hash).toBe('#contacto')
  })

  it('treats a bare hash link as a section of the home page', () => {
    addSection('nosotros', 450)
    const { handleScrollToSection } = renderOn('/')

    handleScrollToSection(clickEvent(), '#nosotros')

    expect(scrollTo).toHaveBeenCalledWith({ top: 450 - HEADER_OFFSET, behavior: 'smooth' })
    expect(navigation.push).not.toHaveBeenCalled()
  })

  it('does nothing when the target section is not on the current page', () => {
    const { handleScrollToSection } = renderOn('/')

    handleScrollToSection(clickEvent(), '/#inexistente')

    expect(scrollTo).not.toHaveBeenCalled()
    expect(pushState).not.toHaveBeenCalled()
    expect(navigation.push).not.toHaveBeenCalled()
  })

  it('navigates to the other page keeping the hash when the section lives on a different page', () => {
    addSection('servicios', 200)
    const { handleScrollToSection } = renderOn('/contacto')

    handleScrollToSection(clickEvent(), '/#servicios')

    expect(navigation.push).toHaveBeenCalledWith('/#servicios')
    expect(scrollTo).not.toHaveBeenCalled()
  })
})

describe('initial hash on page load', () => {
  it('scrolls to the section in the URL hash once the page has had time to render', () => {
    vi.useFakeTimers()
    const sectionTop = 900
    addSection('servicios', sectionTop)
    window.history.replaceState(null, '', '/#servicios')

    renderOn('/')
    expect(scrollTo).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(INITIAL_HASH_DELAY_MS)
    })
    expect(scrollTo).toHaveBeenCalledWith({ top: sectionTop - HEADER_OFFSET, behavior: 'smooth' })
  })

  it('does not scroll on load when the URL has no hash', () => {
    vi.useFakeTimers()
    addSection('servicios', 900)

    renderOn('/')
    act(() => {
      vi.runAllTimers()
    })

    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('does not scroll on load when the hash names a section that does not exist', () => {
    vi.useFakeTimers()
    window.history.replaceState(null, '', '/#inexistente')

    renderOn('/')
    act(() => {
      vi.runAllTimers()
    })

    expect(scrollTo).not.toHaveBeenCalled()
  })
})
