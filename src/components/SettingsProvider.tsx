'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { SiteSettings } from '@/types/settings'

const SettingsContext = createContext<SiteSettings | null>(null)

/**
 * Shares the site settings fetched once on the server (root layout) with client components,
 * instead of every component calling the settings server action on mount.
 */
export function SettingsProvider({ settings, children }: { settings: SiteSettings; children: ReactNode }) {
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>
}

export function useSettings(): SiteSettings {
  const settings = useContext(SettingsContext)
  if (!settings) throw new Error('useSettings must be used inside <SettingsProvider>')
  return settings
}
