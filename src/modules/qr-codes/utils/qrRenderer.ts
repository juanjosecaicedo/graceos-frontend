import QRCode from "qrcode"
import { QRSettings } from "@/modules/qr-codes/types"

export async function renderCustomQRCode(content: string, settings: QRSettings): Promise<string> {
  const qr = QRCode.create(content, {
    errorCorrectionLevel: (settings.error_level as QRCode.QRCodeErrorCorrectionLevel) || "M",
  })

  const modules = qr.modules
  const matrixSize = modules.size

  // Canvas calculations
  const size = settings.size || 300
  const marginModules = settings.margin ?? 2
  const totalModules = matrixSize + marginModules * 2
  const tileSize = size / totalModules

  // Frame calculation
  const hasFrame = settings.has_frame && settings.frame_text
  const frameHeaderHeight = hasFrame ? Math.max(36, Math.round(size * 0.16)) : 0
  const canvasWidth = size
  const canvasHeight = size + frameHeaderHeight

  const canvas = document.createElement("canvas")
  canvas.width = canvasWidth
  canvas.height = canvasHeight
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Could not get canvas context")

  // Fill background
  ctx.fillStyle = settings.bg_color || "#FFFFFF"
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)

  // Foreground fill / gradient setup
  let fgStyle: string | CanvasGradient = settings.fg_color || "#000000"
  if (settings.has_gradient && settings.gradient_start_color && settings.gradient_end_color) {
    let grad: CanvasGradient
    if (settings.gradient_direction === "to-right") {
      grad = ctx.createLinearGradient(0, 0, size, 0)
    } else if (settings.gradient_direction === "to-bottom") {
      grad = ctx.createLinearGradient(0, 0, 0, size)
    } else {
      grad = ctx.createLinearGradient(0, 0, size, size)
    }
    grad.addColorStop(0, settings.gradient_start_color)
    grad.addColorStop(1, settings.gradient_end_color)
    fgStyle = grad
  }

  // Helper to check finder pattern coordinates (7x7 at top-left, top-right, bottom-left)
  const isFinderPattern = (r: number, c: number): boolean => {
    if (r < 7 && c < 7) return true
    if (r < 7 && c >= matrixSize - 7) return true
    if (r >= matrixSize - 7 && c < 7) return true
    return false
  }

  // Render QR Modules
  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      if (modules.get(r, c)) {
        const x = (c + marginModules) * tileSize
        const y = (r + marginModules) * tileSize

        ctx.fillStyle = fgStyle

        if (isFinderPattern(r, c)) {
          if (settings.corner_style === "rounded" || settings.corner_style === "extra-rounded") {
            const rad = settings.corner_style === "extra-rounded" ? tileSize * 0.45 : tileSize * 0.25
            ctx.beginPath()
            if (ctx.roundRect) {
              ctx.roundRect(x, y, tileSize, tileSize, rad)
            } else {
              ctx.rect(x, y, tileSize, tileSize)
            }
            ctx.fill()
          } else {
            ctx.fillRect(x, y, tileSize, tileSize)
          }
        } else {
          const style = settings.dot_style || "square"
          if (style === "dots") {
            ctx.beginPath()
            ctx.arc(x + tileSize / 2, y + tileSize / 2, (tileSize * 0.85) / 2, 0, Math.PI * 2)
            ctx.fill()
          } else if (style === "rounded") {
            ctx.beginPath()
            if (ctx.roundRect) {
              ctx.roundRect(x + 0.3, y + 0.3, tileSize - 0.6, tileSize - 0.6, tileSize * 0.35)
            } else {
              ctx.rect(x, y, tileSize, tileSize)
            }
            ctx.fill()
          } else if (style === "classy") {
            ctx.beginPath()
            if (ctx.roundRect) {
              ctx.roundRect(x + 0.3, y + 0.3, tileSize - 0.6, tileSize - 0.6, [tileSize * 0.4, 0, tileSize * 0.4, 0])
            } else {
              ctx.rect(x, y, tileSize, tileSize)
            }
            ctx.fill()
          } else {
            ctx.fillRect(x, y, tileSize, tileSize)
          }
        }
      }
    }
  }

  // Draw Logo if configured
  if (settings.has_logo && settings.logo_url) {
    try {
      const logoImg = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image()
        img.crossOrigin = "anonymous"
        img.onload = () => resolve(img)
        img.onerror = () => reject(new Error("Failed to load logo image"))
        img.src = settings.logo_url
      })

      const logoPercent = (settings.logo_size || 20) / 100
      const logoWidth = size * logoPercent
      const logoHeight = (logoImg.height / logoImg.width) * logoWidth || logoWidth
      const logoX = (canvasWidth - logoWidth) / 2
      const logoY = (size - logoHeight) / 2

      // Draw background padding box for logo
      const pad = logoWidth * 0.12
      ctx.fillStyle = settings.bg_color || "#FFFFFF"
      ctx.beginPath()
      if (ctx.roundRect) {
        ctx.roundRect(logoX - pad, logoY - pad, logoWidth + pad * 2, logoHeight + pad * 2, pad * 1.2)
      } else {
        ctx.fillRect(logoX - pad, logoY - pad, logoWidth + pad * 2, logoHeight + pad * 2)
      }
      ctx.fill()

      // Draw logo image
      ctx.drawImage(logoImg, logoX, logoY, logoWidth, logoHeight)
    } catch {
      // Ignore logo load error gracefully
    }
  }

  // Draw Frame if configured
  if (hasFrame) {
    ctx.fillStyle = settings.frame_color || "#1E40AF"
    ctx.fillRect(0, size, canvasWidth, frameHeaderHeight)

    ctx.fillStyle = "#FFFFFF"
    ctx.font = `bold ${Math.max(12, Math.round(frameHeaderHeight * 0.45))}px sans-serif`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(settings.frame_text, canvasWidth / 2, size + frameHeaderHeight / 2)
  }

  return canvas.toDataURL("image/png")
}
