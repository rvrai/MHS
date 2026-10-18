/**
 * Organization theme palette — brand + semantic colors.
 * Injected as CSS custom properties (see `applyOrgTheme`) so that every panel
 * uses ONLY the colors defined for the organization in the Super Admin panel.
 *
 * Semantic mapping:
 *   success  → green   (Success)
 *   error    → red     (Error)
 *   warning  → yellow  (Processing)
 *   pending  → gray    (Just created / not under processing)
 */
export interface OrgTheme {
  name?: string;
  code?: string | null;
  logo?: string | null;
  favicon?: string | null;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  successColor?: string;
  errorColor?: string;
  warningColor?: string;
  pendingColor?: string;
  backgroundColor?: string;
  textPrimaryColor?: string;
  textSecondaryColor?: string;
}

export const DEFAULT_PALETTE: Record<string, string> = {
  primaryColor: '#3B82F6',
  secondaryColor: '#8B5CF6',
  accentColor: '#06B6D4',
  successColor: '#10B981',
  errorColor: '#EF4444',
  warningColor: '#F59E0B',
  pendingColor: '#6B7280',
  backgroundColor: '#0A0E17',
  textPrimaryColor: '#F1F5F9',
  textSecondaryColor: '#94A3B8',
};

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h || '000000', 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function darken(hex: string, amount = 0.15): string {
  const [r, g, b] = hexToRgb(hex);
  const d = (v: number) => Math.max(0, Math.round(v * (1 - amount)));
  const toHex = (v: number) => v.toString(16).padStart(2, '0');
  return `#${toHex(d(r))}${toHex(d(g))}${toHex(d(b))}`;
}

/** CSS variable name, theme key, and whether hover/muted variants should be derived. */
const PALETTE_VARS: Array<[string, keyof OrgTheme, boolean]> = [
  ['--color-primary', 'primaryColor', true],
  ['--color-secondary', 'secondaryColor', false],
  ['--color-accent', 'accentColor', true],
  ['--color-success', 'successColor', true],
  ['--color-error', 'errorColor', true],
  ['--color-warning', 'warningColor', true],
  ['--color-pending', 'pendingColor', true],
  ['--color-bg', 'backgroundColor', false],
  ['--color-text-primary', 'textPrimaryColor', false],
  ['--color-text-secondary', 'textSecondaryColor', false],
];

/**
 * Apply an organization's theme by writing the palette (plus derived hover/muted
 * shades) as CSS custom properties on <html>. Panels call this after fetching
 * GET /api/theme. Also updates the browser favicon when one is defined.
 */
export function applyOrgTheme(theme: OrgTheme = {}): void {
  const root = document.documentElement;
  for (const [cssVar, key, variants] of PALETTE_VARS) {
    const color = (theme[key] as string | undefined) || DEFAULT_PALETTE[key as string] || '#888888';
    const [r, g, b] = hexToRgb(color);
    // Store as space-separated RGB so Tailwind can use `rgb(var(--x) / <alpha-value>)`.
    root.style.setProperty(cssVar, `${r} ${g} ${b}`);
    if (variants) {
      const hover = darken(color);
      const [hr, hg, hb] = hexToRgb(hover);
      root.style.setProperty(`${cssVar}-hover`, `${hr} ${hg} ${hb}`);
      root.style.setProperty(`${cssVar}-muted`, rgba(color, 0.15));
    }
  }

  if (typeof theme.favicon === 'string' && theme.favicon) {
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = theme.favicon;
  }
}

/**
 * Fetch the current organization's theme from `GET {baseUrl}/theme` (auth via the
 * token stored under `tokenKey`) and apply it. No-op on failure — defaults remain.
 */
export async function loadOrgTheme(tokenKey: string, baseUrl = '/api'): Promise<void> {
  try {
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem(tokenKey) : null;
    const res = await fetch(`${baseUrl}/theme`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) return;
    const json = await res.json();
    if (json?.success) applyOrgTheme(json.data);
  } catch {
    /* theme is optional — keep defaults */
  }
}
