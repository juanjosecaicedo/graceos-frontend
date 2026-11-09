import QRCode from "qrcode";
import { QRSettings } from "@/modules/qr-codes/types";
import { isFinderPattern, getForegroundStyle, drawModuleShape } from "./qr-renderer-helpers";
import { drawLogo, drawFrame } from "./qr-logo-frame";

export async function renderCustomQRCode(content: string, settings: QRSettings): Promise<string> {
  const qr = QRCode.create(content, {
    errorCorrectionLevel: (settings.error_level as QRCode.QRCodeErrorCorrectionLevel) || "M",
  });
  const modules = qr.modules;
  const matrixSize = modules.size;
  const size = settings.size || 300;
  const margin = settings.margin ?? 2;
  const tileSize = size / (matrixSize + margin * 2);

  const hasFrame = Boolean(settings.has_frame && settings.frame_text);
  const frameHeight = hasFrame ? Math.max(36, Math.round(size * 0.16)) : 0;
  const canvasWidth = size;
  const canvasHeight = size + frameHeight;

  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get canvas context");

  ctx.fillStyle = settings.bg_color || "#FFFFFF";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const fgStyle = getForegroundStyle(ctx, settings, size);

  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      if (modules.get(r, c)) {
        const x = (c + margin) * tileSize;
        const y = (r + margin) * tileSize;
        ctx.fillStyle = fgStyle;
        const isFinder = isFinderPattern(r, c, matrixSize);
        drawModuleShape(ctx, x, y, tileSize, settings, isFinder);
      }
    }
  }

  await drawLogo(ctx, settings, canvasWidth, size);
  drawFrame(ctx, settings, canvasWidth, size, frameHeight);

  return canvas.toDataURL("image/png");
}
