export const PRESET_COLORS = [
  { name: "Amber", hex: "#bd4d19" },
  { name: "Blue", hex: "#0e44e0" },
  { name: "Cyan", hex: "#007593" },
  { name: "Emerald", hex: "#007a57" },
  { name: "Fuchsia", hex: "#aa00b3" },
  { name: "Green", hex: "#008236" },
  { name: "Indigo", hex: "#4329d1" },
  { name: "Lime", hex: "#97e73c" },
  { name: "Orange", hex: "#cd3517" },
  { name: "Pink", hex: "#c9005c" },
] as const;

export function getCheckColor(hex: string): string {
  const clean = hex.replace("#", "").slice(0, 6);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? "#1a1a1a" : "#ffffff";
}
