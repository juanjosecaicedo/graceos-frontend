export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const clean = hex.replace('#', '').slice(0, 6)
  const r = parseInt(clean.slice(0, 2), 16) / 255
  const g = parseInt(clean.slice(2, 4), 16) / 255
  const b = parseInt(clean.slice(4, 6), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1))
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

export function hslToCssVar(h: number, s: number, l: number): string {
  return `hsl(${h} ${s}% ${l}%)`
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '').slice(0, 6)
  if (clean.length < 6) return 0
  const toLinear = (c: number) => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  const r = toLinear(parseInt(clean.slice(0, 2), 16) / 255)
  const g = toLinear(parseInt(clean.slice(2, 4), 16) / 255)
  const b = toLinear(parseInt(clean.slice(4, 6), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function getForegroundVar(hex: string): string {
  return relativeLuminance(hex) > 0.4 ? '#0f172a' : '#ffffff'
}

export function applyPrimaryColor(hex: string): void {
  if (typeof document === 'undefined') return
  if (!hex) return

  const clean = hex.replace('#', '').trim()
  if (clean.length !== 6 && clean.length !== 3) return
  const fullHex = `#${clean}`

  const foreground = getForegroundVar(fullHex)
  const root = document.documentElement

  root.style.setProperty('--primary', fullHex)
  root.style.setProperty('--primary-foreground', foreground)
  root.style.setProperty('--ring', fullHex)
  root.style.setProperty('--sidebar-primary', fullHex)
  root.style.setProperty('--sidebar-primary-foreground', foreground)
  root.style.setProperty('--sidebar-ring', fullHex)

  // Limpiar propiedades que no deben ser sobreescritas
  root.style.removeProperty('--secondary-foreground')
  root.style.removeProperty('--accent-foreground')
}

export const DEFAULT_PRIMARY_COLOR = '#008236'
export const LOCAL_STORAGE_COLOR_KEY = 'app_primary_color_v1'

