import { DEFAULT_CLIENT_PRIMARY_COLOR } from './defaultClientPrimaryColor'

export type ClientThemeMode = 'dark' | 'light'
export type ClientBgStyle = 'carbon' | 'solid'

function parseHex(hex: string): { r: number; g: number; b: number } | null {
  const h = hex.trim()
  if (!/^#[0-9a-fA-F]{6}$/.test(h)) return null
  return {
    r: Number.parseInt(h.slice(1, 3), 16),
    g: Number.parseInt(h.slice(3, 5), 16),
    b: Number.parseInt(h.slice(5, 7), 16),
  }
}

/** Secondaire soft si le coach n’en a pas défini. */
export function deriveSecondaryColor(primary: string): string {
  const rgb = parseHex(primary)
  if (!rgb) return '#6b7280'
  const mix = (c: number) => Math.round(c * 0.55 + 140 * 0.45)
  const to = (n: number) => n.toString(16).padStart(2, '0')
  return `#${to(mix(rgb.r))}${to(mix(rgb.g))}${to(mix(rgb.b))}`
}

function relativeLuminance(rgb: { r: number; g: number; b: number }): number {
  return (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255
}

function toHex({ r, g, b }: { r: number; g: number; b: number }): string {
  const to = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`
}

/** Encre sur fond brand : blanc si brand sombre, encre si brand claire. */
export function contrastBrandFg(brandHex: string): '#ffffff' | '#1a1a1e' {
  const rgb = parseHex(brandHex)
  if (!rgb) return '#ffffff'
  // Seuil un peu bas : blanc / quasi-blanc (#f5f5f5…) → toujours encre sombre.
  return relativeLuminance(rgb) > 0.55 ? '#1a1a1e' : '#ffffff'
}

/**
 * Encre « brand » lisible sur surface claire/sombre.
 * Si la brand est trop claire (lavande…), on l’assombrit en gardant la teinte.
 */
export function readableBrandInk(brandHex: string): string {
  const rgb = parseHex(brandHex)
  if (!rgb) return brandHex.trim() || DEFAULT_CLIENT_PRIMARY_COLOR
  const lum = relativeLuminance(rgb)
  if (lum <= 0.48) return brandHex.trim()
  // Mix vers encre produit (#1a1a1e) — plus agressif si très clair.
  const keep = lum > 0.78 ? 0.38 : lum > 0.65 ? 0.48 : 0.62
  const ink = 0x1a
  return toHex({
    r: rgb.r * keep + ink * (1 - keep),
    g: rgb.g * keep + ink * (1 - keep),
    b: rgb.b * keep + ink * (1 - keep),
  })
}

export type ShowroomTagTone = 'soft' | 'solid'

/** Mix hex vers blanc (0–1). */
function mixWithWhite(rgb: { r: number; g: number; b: number }, amount: number) {
  const a = Math.max(0, Math.min(1, amount))
  return {
    r: rgb.r + (255 - rgb.r) * a,
    g: rgb.g + (255 - rgb.g) * a,
    b: rgb.b + (255 - rgb.b) * a,
  }
}

/**
 * Fill teinté (legacy / surfaces semaine) : brand sombre → éclaircie.
 * Les pastilles « soft » utilisent plutôt un chip clair + bordure brand.
 */
export function showroomTagFill(brandHex: string): string {
  const brand = brandHex.trim() || DEFAULT_CLIENT_PRIMARY_COLOR
  const rgb = parseHex(brand)
  if (!rgb) return brand
  const lum = relativeLuminance(rgb)
  if (lum >= 0.55) return brand
  let amount = 0.48
  let lifted = mixWithWhite(rgb, amount)
  for (let i = 0; i < 8 && relativeLuminance(lifted) < 0.64; i++) {
    amount = Math.min(0.8, amount + 0.07)
    lifted = mixWithWhite(rgb, amount)
  }
  return toHex(lifted)
}

/**
 * Style pastille showroom / client (couleur coach).
 * Défaut = solid : fill brand + encre contrastée (comme CTA « Je suis intéressé »).
 * soft = variante légère (chip clair + anneau) si besoin ponctuel.
 */
export function showroomTagStyle(
  brandHex: string,
  tone: ShowroomTagTone = 'solid',
): { background: string; color: string; boxShadow?: string } {
  const brand = brandHex.trim() || DEFAULT_CLIENT_PRIMARY_COLOR
  if (!brand.startsWith('#')) {
    if (tone === 'soft') {
      return {
        background: '#f3f4f7',
        color: 'var(--brand)',
        boxShadow: 'inset 0 0 0 1.5px var(--brand)',
      }
    }
    return { background: 'var(--brand)', color: 'var(--brand-fg)' }
  }
  if (tone === 'soft') {
    return {
      background: '#f3f4f7',
      color: readableBrandInk(brand),
      boxShadow: `inset 0 0 0 1.5px ${brand}`,
    }
  }
  return { background: brand, color: contrastBrandFg(brand) }
}

export function resolveClientBrandColors(opts: {
  primaryColor?: string | null
  secondaryColor?: string | null
}) {
  const primary = opts.primaryColor?.trim() || DEFAULT_CLIENT_PRIMARY_COLOR
  const secondary = opts.secondaryColor?.trim() || deriveSecondaryColor(primary)
  return { primary, secondary, brandFg: contrastBrandFg(primary) }
}

export function normalizeThemeMode(raw: string | null | undefined): ClientThemeMode {
  return raw === 'light' ? 'light' : 'dark'
}

export function normalizeBgStyle(raw: string | null | undefined): ClientBgStyle {
  return raw === 'solid' ? 'solid' : 'carbon'
}
