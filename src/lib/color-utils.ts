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
  return `${h} ${s}% ${l}%`
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '').slice(0, 6)
  const toLinear = (c: number) => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  const r = toLinear(parseInt(clean.slice(0, 2), 16) / 255)
  const g = toLinear(parseInt(clean.slice(2, 4), 16) / 255)
  const b = toLinear(parseInt(clean.slice(4, 6), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function getForegroundVar(hex: string): string {
  return relativeLuminance(hex) > 0.35 ? '0 0% 10%' : '0 0% 98%'
}

export function applyPrimaryColor(hex: string): void {
  const { h, s, l } = hexToHsl(hex)
  const primary = hslToCssVar(h, s, l)
  const foreground = getForegroundVar(hex)
  const root = document.documentElement
  root.style.setProperty('--primary', primary)
  root.style.setProperty('--primary-foreground', foreground)
  root.style.setProperty('--ring', primary)
  root.style.setProperty('--secondary-foreground', primary)
  root.style.setProperty('--accent-foreground', primary)
}

export const DEFAULT_PRIMARY_COLOR = '#32832d'
export const LOCAL_STORAGE_COLOR_KEY = 'app_primary_color_v1'
