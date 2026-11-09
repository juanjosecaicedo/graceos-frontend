import { QRSettings } from "@/modules/qr-codes/types";

export async function drawLogo(
  ctx: CanvasRenderingContext2D,
  settings: QRSettings,
  width: number,
  size: number
): Promise<void> {
  if (!settings.has_logo || !settings.logo_url) return;
  try {
    const logoImg = await new Promise<HTMLImageElement>((res, rej) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => res(img);
      img.onerror = () => rej(new Error("Failed logo"));
      img.src = settings.logo_url!;
    });
    const percent = (settings.logo_size || 20) / 100;
    const lWidth = size * percent;
    const lHeight = (logoImg.height / logoImg.width) * lWidth || lWidth;
    const x = (width - lWidth) / 2;
    const y = (size - lHeight) / 2;
    const pad = lWidth * 0.12;

    ctx.fillStyle = settings.bg_color || "#FFFFFF";
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x - pad, y - pad, lWidth + pad * 2, lHeight + pad * 2, pad * 1.2);
    } else {
      ctx.fillRect(x - pad, y - pad, lWidth + pad * 2, lHeight + pad * 2);
    }
    ctx.fill();
    ctx.drawImage(logoImg, x, y, lWidth, lHeight);
  } catch {
    // Graceful error ignore
  }
}

export function drawFrame(
  ctx: CanvasRenderingContext2D,
  settings: QRSettings,
  width: number,
  size: number,
  headerHeight: number
): void {
  if (!settings.has_frame || !settings.frame_text) return;
  ctx.fillStyle = settings.frame_color || "#1E40AF";
  ctx.fillRect(0, size, width, headerHeight);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `bold ${Math.max(12, Math.round(headerHeight * 0.45))}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(settings.frame_text, width / 2, size + headerHeight / 2);
}
