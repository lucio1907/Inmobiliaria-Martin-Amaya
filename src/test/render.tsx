import { render, type RenderOptions, type RenderResult } from '@testing-library/react'
import type { ReactElement } from 'react'
import { SettingsProvider } from '@/components/SettingsProvider'
import type { SiteSettings } from '@/types/settings'
import { buildSettings } from './factories'

/**
 * Renders `ui` inside the SettingsProvider, as the root layout does in the app.
 * Returns the settings that were provided so tests derive expectations from them.
 */
export function renderWithSettings(
  ui: ReactElement,
  settings: SiteSettings = buildSettings(),
  options?: Omit<RenderOptions, 'wrapper'>,
): RenderResult & { settings: SiteSettings } {
  const result = render(ui, {
    ...options,
    wrapper: ({ children }) => <SettingsProvider settings={settings}>{children}</SettingsProvider>,
  })
  return { ...result, settings }
}
