/**
 * Whether a social link the admin saved points to an actual profile.
 * Empty values and bare network home pages (e.g. "https://tiktok.com") lead nowhere useful.
 */
export function isProfileUrl(value: string | undefined): boolean {
  const trimmed = value?.trim()
  if (!trimmed) return false

  try {
    const url = new URL(trimmed)
    const isWebLink = url.protocol === 'https:' || url.protocol === 'http:'
    return isWebLink && url.pathname.replace(/\/+$/, '') !== ''
  } catch {
    return false
  }
}
