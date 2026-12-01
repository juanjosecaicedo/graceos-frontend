import type { CSSProperties } from "react";

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace("#", "").trim();
  const normalized =
    clean.length === 3
      ? `${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`
      : clean;

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return null;
  }

  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number | null {
  const rgbA = hexToRgb(hexA);
  const rgbB = hexToRgb(hexB);
  if (!rgbA || !rgbB) return null;

  const lumA = relativeLuminance(rgbA);
  const lumB = relativeLuminance(rgbB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);

  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function evaluateThemeContrast(params: {
  textColor: string;
  backgroundColor: string;
  backgroundType: "solid" | "gradient";
  gradientEndColor?: string | null;
  minRatio: number;
}): { ratio: number | null; meetsWcagAa: boolean } {
  const primary = contrastRatio(params.textColor, params.backgroundColor);
  if (primary === null) return { ratio: null, meetsWcagAa: false };

  let ratio = primary;
  if (params.backgroundType === "gradient" && params.gradientEndColor) {
    const secondary = contrastRatio(params.textColor, params.gradientEndColor);
    if (secondary !== null) {
      ratio = Math.min(primary, secondary);
    }
  }

  return {
    ratio,
    meetsWcagAa: ratio >= params.minRatio,
  };
}

export function getThemeBackgroundStyle(params: {
  backgroundType: "solid" | "gradient";
  backgroundColor: string;
  gradientEndColor?: string | null;
  textColor: string;
}): CSSProperties {
  const background =
    params.backgroundType === "gradient" && params.gradientEndColor
      ? `linear-gradient(135deg, ${params.backgroundColor} 0%, ${params.gradientEndColor} 100%)`
      : params.backgroundColor;

  return {
    background,
    color: params.textColor,
  };
}

export function getThemeFontClass(font: string): string {
  switch (font) {
    case "serif":
      return "font-serif";
    case "mono":
      return "font-mono";
    case "display":
      return "font-sans tracking-tight font-semibold";
    default:
      return "font-sans";
  }
}

export function getThemeAlignClass(align: string): string {
  switch (align) {
    case "left":
      return "text-left items-start";
    case "right":
      return "text-right items-end";
    default:
      return "text-center items-center";
  }
}

