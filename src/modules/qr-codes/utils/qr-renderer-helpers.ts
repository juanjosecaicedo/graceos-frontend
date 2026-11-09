import { QRSettings } from "@/modules/qr-codes/types";

export function isFinderPattern(r: number, c: number, size: number): boolean {
  if (r < 7 && c < 7) return true;
  if (r < 7 && c >= size - 7) return true;
  if (r >= size - 7 && c < 7) return true;
  return false;
}

export function getForegroundStyle(
  ctx: CanvasRenderingContext2D,
  settings: QRSettings,
  size: number
): string | CanvasGradient {
  if (settings.has_gradient && settings.gradient_start_color && settings.gradient_end_color) {
    const dir = settings.gradient_direction;
    const grad = dir === "to-right"
      ? ctx.createLinearGradient(0, 0, size, 0)
      : dir === "to-bottom"
        ? ctx.createLinearGradient(0, 0, 0, size)
        : ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, settings.gradient_start_color);
    grad.addColorStop(1, settings.gradient_end_color);
    return grad;
  }
  return settings.fg_color || "#000000";
}

export function drawModuleShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  settings: QRSettings,
  isFinder: boolean
): void {
  if (isFinder) {
    if (settings.corner_style === "rounded" || settings.corner_style === "extra-rounded") {
      const rad = settings.corner_style === "extra-rounded" ? size * 0.45 : size * 0.25;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, size, size, rad);
      else ctx.rect(x, y, size, size);
      ctx.fill();
    } else {
      ctx.fillRect(x, y, size, size);
    }
    return;
  }

  const style = settings.dot_style || "square";
  if (style === "dots") {
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, (size * 0.85) / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === "rounded") {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x + 0.3, y + 0.3, size - 0.6, size - 0.6, size * 0.35);
    else ctx.rect(x, y, size, size);
    ctx.fill();
  } else if (style === "classy") {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x + 0.3, y + 0.3, size - 0.6, size - 0.6, [size * 0.4, 0, size * 0.4, 0]);
    else ctx.rect(x, y, size, size);
    ctx.fill();
  } else {
    ctx.fillRect(x, y, size, size);
  }
}
