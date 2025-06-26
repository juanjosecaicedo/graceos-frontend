"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import QRCode from "qrcode"
import { Download, Copy } from "lucide-react"

const QRGenerator = () => {
  const [qrText, setQrText] = useState("")
  const [qrCode, setQrCode] = useState("")
  const [size, setSize] = useState(256)
  const [bgColor, setBgColor] = useState("#FFFFFF")
  const [fgColor, setFgColor] = useState("#000000")
  const qrCodeRef = useRef<HTMLDivElement>(null)

  const generateQrCode = async () => {
    try {
      const qrCodeDataUrl = await QRCode.toDataURL(qrText, {
        width: size,
        height: size,
        margin: 1,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      })
      setQrCode(qrCodeDataUrl)
    } catch (error) {
      console.error("Error generating QR code:", error)
      toast.error("Error generating QR code", {
        description: "Please check your input and try again.",
      })
    }
  }

  const handleDownload = () => {
    if (qrCode) {
      const link = document.createElement("a")
      link.href = qrCode
      link.download = "qrcode.png"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } else {
      toast.warning("No QR code generated", {
        description: "Please generate a QR code first.",
      })
    }
  }

  const handleCopy = () => {
    if (qrCode) {
      navigator.clipboard.writeText(qrCode)
      toast.success("QR code URL copied", {
        description: "The QR code URL has been copied to the clipboard.",
      })
    } else {
      toast.warning("No QR code generated", {
        description: "Please generate a QR code first.",
      })
    }
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg shadow-lg p-8 w-full max-w-md mx-auto">
      <h2 className="text-lg font-bold mb-6 text-center">QR Code Generator</h2>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="qr-text">Text to encode</Label>
          <Textarea value={qrText} onChange={(e) => setQrText(e.target.value)} id="qr-text" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="qr-size">Size (pixels)</Label>
          <Input type="number" value={size} onChange={(e) => setSize(Number.parseInt(e.target.value))} id="qr-size" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="qr-bg-color">Background Color</Label>
          <Input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} id="qr-bg-color" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="qr-fg-color">Foreground Color</Label>
          <Input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} id="qr-fg-color" />
        </div>

        <Button onClick={generateQrCode} className="bg-blue-500 text-white rounded-lg px-4 py-2">
          Generate QR Code
        </Button>
      </div>

      {qrCode && (
        <div className="mt-8 text-center">
          <img src={qrCode || "/placeholder.svg"} alt="QR Code" style={{ maxWidth: "100%", height: "auto" }} />
          <div className="flex justify-center mt-4 space-x-4">
            <button onClick={handleDownload} className="bg-gray-200 dark:bg-gray-700 rounded-lg p-2">
              <Download className="w-5 h-5" />
            </button>
            <button onClick={handleCopy} className="bg-gray-200 dark:bg-gray-700 rounded-lg p-2">
              <Copy className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default QRGenerator
