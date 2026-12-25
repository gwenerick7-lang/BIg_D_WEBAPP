/**
 * Resolves public asset paths against Vite's configured `base`
 * so `/assets/...` works on both localhost and subpath hosts like GitHub Pages.
 */
export function assetUrl(path?: string): string {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${cleanPath}`;
}
