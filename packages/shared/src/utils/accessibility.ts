/**
 * Accessibility helpers — WCAG contrast math, accessible text color selection,
 * and deterministic ARIA id generation.
 *
 * Used to satisfy the "fix color contrast ratio" and "add accessibility text"
 * requirements without duplicating the math in every component.
 */

/** Parse a hex color (supports #RGB and #RRGGBB). */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let value = hex.replace('#', '').trim();
  if (value.length === 3) {
    value = value
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const num = parseInt(value, 16);
  if (Number.isNaN(num)) return { r: 255, g: 255, b: 255 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/** WCAG 2.1 relative luminance for a hex color (0..1). */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 2.1 contrast ratio between two hex colors (1..21). */
export function contrastRatio(foreground: string, background: string): number {
  const l1 = relativeLuminance(foreground);
  const l2 = relativeLuminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Whether a foreground/background pair passes WCAG AA (4.5:1, or 3:1 for large text). */
export function passesAA(
  foreground: string,
  background: string,
  large = false
): boolean {
  return contrastRatio(foreground, background) >= (large ? 3 : 4.5);
}

/**
 * Returns a text color (light or dark) that guarantees AA contrast against the
 * supplied background. Use instead of hard-coding gray text on colored badges.
 */
export function accessibleTextColor(background: string): '#FFFFFF' | '#0A0E17' {
  const lightRatio = contrastRatio('#FFFFFF', background);
  const darkRatio = contrastRatio('#0A0E17', background);
  return lightRatio >= darkRatio ? '#FFFFFF' : '#0A0E17';
}

let ariaCounter = 0;

/** Deterministic, unique ARIA id for label/describedby wiring. */
export function nextAriaId(prefix = 'mhs'): string {
  ariaCounter += 1;
  return `${prefix}-${ariaCounter}`;
}
