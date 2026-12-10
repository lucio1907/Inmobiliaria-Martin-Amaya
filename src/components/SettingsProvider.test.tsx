import { render, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { buildSettings } from '@/test/factories'
import { SettingsProvider, useSettings } from './SettingsProvider'

describe('SettingsProvider / useSettings', () => {
  it('gives consumers the exact settings object provided by the layout', () => {
    const settings = buildSettings()
    const wrapper = ({ children }: { children: ReactNode }) => (
      <SettingsProvider settings={settings}>{children}</SettingsProvider>
    )

    const { result } = renderHook(() => useSettings(), { wrapper })

    expect(result.current).toBe(settings)
  })

  it('renders its children', () => {
    const settings = buildSettings()
    const { getByText } = render(
      <SettingsProvider settings={settings}>
        <p>{settings.contact.email}</p>
      </SettingsProvider>,
    )

    expect(getByText(settings.contact.email)).toBeInTheDocument()
  })

  it('throws a descriptive error when used outside the provider', () => {
    // React logs the uncaught render error; keep the test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useSettings())).toThrow('useSettings must be used inside <SettingsProvider>')
  })
})
