/**
 * Builds a URL-safe slug. Accented letters are folded to their base letter
 * (é → e, ñ → n) instead of being dropped, so Spanish titles stay readable.
 */
export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
