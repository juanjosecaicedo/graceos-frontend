"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { toast } from "sonner"
import QRCode from "qrcode"
import {
  QrCode,
  Download,
  Save,
  Eye,
  Palette,
  Settings,
  Sparkles,
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Copy,
  Share,
  BarChart3,
} from "lucide-react"
import type { QRCodeFormData } from "@/lib/validations"

// Datos de ejemplo para QR codes guardados
const mockQRCodes = [
  {
    id: 1,
    name: "Sitio Web Iglesia",
    description: "QR para el sitio web principal",
    type: "url",
    content: "https://iglesia.com",
    category: "marketing",
    scanCount: 245,
    isActive: true,
    createdAt: "2024-01-15",
    foregroundColor: "#1a365d",
    backgroundColor: "#ffffff",
    hasLogo: true,
    size: 300,
  },
  {
    id: 2,
    name: "Contacto Pastor",
    description: "Información de contacto del pastor",
    type: "vcard",
    content:
      "BEGIN:VCARD\nVERSION:3.0\nFN:Pastor Juan Pérez\nORG:Iglesia Central\nTEL:+1234567890\nEMAIL:pastor@iglesia.com\nEND:VCARD",
    category: "contact",
    scanCount: 89,
    isActive: true,
    createdAt: "2024-01-20",
    foregroundColor: "#2d3748",
    backgroundColor: "#f7fafc",
    hasLogo: false,
    size: 250,
  },
  {
    id: 3,
    name: "WiFi Iglesia",
    description: "Acceso a la red WiFi",
    type: "wifi",
    content: "WIFI:T:WPA;S:IglesiaWiFi;P:password123;H:false;;",
    category: "general",
    scanCount: 156,
    isActive: true,
    createdAt: "2024-01-25",
    foregroundColor: "#2b6cb0",
    backgroundColor: "#ebf8ff",
    hasLogo: false,
    size: 200,
  },
  {
    id: 4,
    name: "Evento Conferencia",
    description: "QR para registro de conferencia",
    type: "event",
    content:
      "BEGIN:VEVENT\nSUMMARY:Conferencia Anual\nDTSTART:20240301T100000Z\nDTEND:20240301T180000Z\nLOCATION:Iglesia Central\nEND:VEVENT",
    category: "event",
    scanCount: 67,
    isActive: false,
    createdAt: "2024-02-01",
    foregroundColor: "#c53030",
    backgroundColor: "#fed7d7",
    hasLogo: true,
    size: 350,
  },
  {
    id: 5,
    name: "Donaciones Online",
    description: "Link para donaciones",
    type: "url",
    content: "https://iglesia.com/donaciones",
    category: "marketing",
    scanCount: 312,
    isActive: true,
    createdAt: "2024-02-10",
    foregroundColor: "#38a169",
    backgroundColor: "#f0fff4",
    hasLogo: true,
    size: 300,
  },
]

export default function QRGeneratorPage() {
  const [activeTab, setActiveTab] = useState("generator")
  const [qrConfig, setQRConfig] = useState<Partial<QRCodeFormData>>({
    name: "",
    description: "",
    content: "",
    type: "url",
    size: 300,
    errorCorrectionLevel: "M",
    foregroundColor: "#000000",
    backgroundColor: "#FFFFFF",
    hasLogo: false,
    logoUrl: "",
    logoSize: 60,
    dotStyle: "square",
    cornerStyle: "square",
    hasFrame: false,
    frameStyle: "none",
    frameText: "",
    frameColor: "#000000",
    hasGradient: false,
    gradientType: "linear",
    gradientDirection: "to-right",
    gradientStartColor: "#000000",
    gradientEndColor: "#666666",
    category: "general",
    tags: [],
    isActive: true,
  })

  const [savedQRCodes, setSavedQRCodes] = useState(mockQRCodes)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterType, setFilterType] = useState("all")
  const [isGenerating, setIsGenerating] = useState(false)
  const [previewQR, setPreviewQR] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Filtrar QR codes guardados
  const filteredQRCodes = savedQRCodes.filter((qr) => {
    const matchesSearch =
      qr.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      qr.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === "all" || qr.category === filterCategory
    const matchesType = filterType === "all" || qr.type === filterType
    return matchesSearch && matchesCategory && matchesType
  })

  // Función para generar contenido específico según el tipo
  const generateContentByType = (type: string, content: string) => {
    switch (type) {
      case "url":
        return content.startsWith("http") ? content : `https://${content}`
      case "email":
        return `mailto:${content}`
      case "phone":
        return `tel:${content}`
      case "wifi":
        // Formato: WIFI:T:WPA;S:SSID;P:password;H:false;;
        return content.startsWith("WIFI:") ? content : `WIFI:T:WPA;S:${content};P:;H:false;;`
      case "text":
      case "vcard":
      case "event":
      default:
        return content
    }
  }

  // Generar QR code real
  const generateQR = async () => {
    if (!qrConfig.content) {
      toast.error("Por favor ingresa el contenido del QR")
      return
    }

    setIsGenerating(true)

    try {
      const qrContent = generateContentByType(qrConfig.type || "text", qrConfig.content)

      // Configuración del QR
      const options = {
        width: qrConfig.size || 300,
        margin: 2,
        color: {
          dark: qrConfig.foregroundColor || "#000000",
          light: qrConfig.backgroundColor || "#FFFFFF",
        },
        errorCorrectionLevel: qrConfig.errorCorrectionLevel || "M",
      }

      // Generar QR como Data URL
      const qrDataURL = await QRCode.toDataURL(qrContent, options)

      // Si tiene logo, necesitamos combinar el QR con el logo
      if (qrConfig.hasLogo && qrConfig.logoUrl) {
        const combinedQR = await addLogoToQR(qrDataURL, qrConfig.logoUrl, qrConfig.logoSize || 60)
        setPreviewQR(combinedQR)
      } else {
        setPreviewQR(qrDataURL)
      }

      toast.success("QR generado exitosamente")
    } catch (error) {
      console.error("Error generando QR:", error)
      toast.error("Error al generar el QR code")
    } finally {
      setIsGenerating(false)
    }
  }

  // Función para agregar logo al QR
  const addLogoToQR = async (qrDataURL: string, logoUrl: string, logoSize: number): Promise<string> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        reject(new Error("No se pudo obtener el contexto del canvas"))
        return
      }

      const qrImage = new Image()
      qrImage.crossOrigin = "anonymous"

      qrImage.onload = () => {
        canvas.width = qrImage.width
        canvas.height = qrImage.height

        // Dibujar el QR
        ctx.drawImage(qrImage, 0, 0)

        // Cargar y dibujar el logo
        const logoImage = new Image()
        logoImage.crossOrigin = "anonymous"

        logoImage.onload = () => {
          const logoSizePixels = (canvas.width * logoSize) / 100
          const x = (canvas.width - logoSizePixels) / 2
          const y = (canvas.height - logoSizePixels) / 2

          // Crear un fondo blanco para el logo
          ctx.fillStyle = "#FFFFFF"
          ctx.fillRect(x - 5, y - 5, logoSizePixels + 10, logoSizePixels + 10)

          // Dibujar el logo
          ctx.drawImage(logoImage, x, y, logoSizePixels, logoSizePixels)

          resolve(canvas.toDataURL())
        }

        logoImage.onerror = () => {
          // Si falla cargar el logo, devolver solo el QR
          resolve(qrDataURL)
        }

        logoImage.src = logoUrl
      }

      qrImage.onerror = () => {
        reject(new Error("Error cargando la imagen del QR"))
      }

      qrImage.src = qrDataURL
    })
  }

  // Auto-generar cuando cambie el contenido o configuración
  useEffect(() => {
    if (qrConfig.content) {
      const timeoutId = setTimeout(() => {
        generateQR()
      }, 500) // Debounce de 500ms

      return () => clearTimeout(timeoutId)
    } else {
      setPreviewQR(null)
    }
  }, [
    qrConfig.content,
    qrConfig.type,
    qrConfig.size,
    qrConfig.foregroundColor,
    qrConfig.backgroundColor,
    qrConfig.errorCorrectionLevel,
    qrConfig.hasLogo,
    qrConfig.logoUrl,
    qrConfig.logoSize,
  ])

  // Descargar QR
  const downloadQR = async (format: "png" | "svg" | "pdf") => {
    if (!previewQR) {
      toast.error("Primero genera un QR code")
      return
    }

    try {
      const link = document.createElement("a")
      link.download = `${qrConfig.name || "qr-code"}.${format}`

      if (format === "png") {
        link.href = previewQR
      } else if (format === "svg") {
        // Generar SVG
        const qrContent = generateContentByType(qrConfig.type || "text", qrConfig.content || "")
        const svgString = await QRCode.toString(qrContent, {
          type: "svg",
          width: qrConfig.size || 300,
          margin: 2,
          color: {
            dark: qrConfig.foregroundColor || "#000000",
            light: qrConfig.backgroundColor || "#FFFFFF",
          },
          errorCorrectionLevel: qrConfig.errorCorrectionLevel || "M",
        })

        const blob = new Blob([svgString], { type: "image/svg+xml" })
        link.href = URL.createObjectURL(blob)
      } else if (format === "pdf") {
        // Para PDF, usamos el PNG en un canvas y lo convertimos
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d")
        const img = new Image()

        img.onload = () => {
          canvas.width = img.width
          canvas.height = img.height
          ctx?.drawImage(img, 0, 0)

          // Aquí podrías usar jsPDF para crear un PDF real
          // Por ahora, descargamos como PNG
          link.href = canvas.toDataURL()
          link.click()
        }

        img.src = previewQR
        return
      }

      link.click()
      toast.success(`QR descargado como ${format.toUpperCase()}`)
    } catch (error) {
      console.error("Error descargando QR:", error)
      toast.error("Error al descargar el QR")
    }
  }

  // Guardar QR
  const saveQR = () => {
    if (!qrConfig.name || !qrConfig.content) {
      toast.error("Por favor completa el nombre y contenido")
      return
    }

    const newQR = {
      id: Date.now(),
      name: qrConfig.name,
      description: qrConfig.description || "",
      type: qrConfig.type || "url",
      content: qrConfig.content,
      category: qrConfig.category || "general",
      scanCount: 0,
      isActive: qrConfig.isActive ?? true,
      createdAt: new Date().toISOString().split("T")[0],
      foregroundColor: qrConfig.foregroundColor || "#000000",
      backgroundColor: qrConfig.backgroundColor || "#FFFFFF",
      hasLogo: qrConfig.hasLogo || false,
      size: qrConfig.size || 300,
    }

    setSavedQRCodes([newQR, ...savedQRCodes])
    toast.success("QR guardado exitosamente")
  }

  // Eliminar QR
  const deleteQR = (id: number) => {
    setSavedQRCodes(savedQRCodes.filter((qr) => qr.id !== id))
    toast.success("QR eliminado")
  }

  // Duplicar QR
  const duplicateQR = (qr: any) => {
    const duplicated = {
      ...qr,
      id: Date.now(),
      name: `${qr.name} (Copia)`,
      scanCount: 0,
      createdAt: new Date().toISOString().split("T")[0],
    }
    setSavedQRCodes([duplicated, ...savedQRCodes])
    toast.success("QR duplicado")
  }

  // Cargar QR existente para editar
  const loadQRForEdit = (qr: any) => {
    setQRConfig({
      name: qr.name,
      description: qr.description,
      content: qr.content,
      type: qr.type,
      size: qr.size,
      foregroundColor: qr.foregroundColor,
      backgroundColor: qr.backgroundColor,
      hasLogo: qr.hasLogo,
      category: qr.category,
      isActive: qr.isActive,
      errorCorrectionLevel: "M",
      logoUrl: "",
      logoSize: 60,
      dotStyle: "square",
      cornerStyle: "square",
      hasFrame: false,
      frameStyle: "none",
      frameText: "",
      frameColor: "#000000",
      hasGradient: false,
      gradientType: "linear",
      gradientDirection: "to-right",
      gradientStartColor: "#000000",
      gradientEndColor: "#666666",
      tags: [],
    })
    setActiveTab("generator")
    toast.success("QR cargado para edición")
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Generador de QR</h2>
          <p className="text-muted-foreground">Crea y personaliza códigos QR para tu iglesia</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="generator">
            <QrCode className="mr-2 h-4 w-4" />
            Generador
          </TabsTrigger>
          <TabsTrigger value="saved">
            <Save className="mr-2 h-4 w-4" />
            QR Guardados ({savedQRCodes.length})
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart3 className="mr-2 h-4 w-4" />
            Estadísticas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="generator" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Panel de Configuración */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Configuración Básica
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre del QR</Label>
                    <Input
                      id="name"
                      placeholder="Ej: Sitio Web Iglesia"
                      value={qrConfig.name}
                      onChange={(e) => setQRConfig({ ...qrConfig, name: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Descripción</Label>
                    <Textarea
                      id="description"
                      placeholder="Descripción opcional..."
                      value={qrConfig.description}
                      onChange={(e) => setQRConfig({ ...qrConfig, description: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="type">Tipo de QR</Label>
                    <Select
                      value={qrConfig.type}
                      onValueChange={(value: any) => setQRConfig({ ...qrConfig, type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="url">URL / Sitio Web</SelectItem>
                        <SelectItem value="text">Texto</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="phone">Teléfono</SelectItem>
                        <SelectItem value="wifi">WiFi</SelectItem>
                        <SelectItem value="vcard">Tarjeta de Contacto</SelectItem>
                        <SelectItem value="event">Evento</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="content">Contenido</Label>
                    <Textarea
                      id="content"
                      placeholder={
                        qrConfig.type === "url"
                          ? "https://ejemplo.com"
                          : qrConfig.type === "text"
                            ? "Tu texto aquí..."
                            : qrConfig.type === "email"
                              ? "correo@ejemplo.com"
                              : qrConfig.type === "phone"
                                ? "+1234567890"
                                : qrConfig.type === "wifi"
                                  ? "NombreRed"
                                  : "Contenido del QR..."
                      }
                      value={qrConfig.content}
                      onChange={(e) => setQRConfig({ ...qrConfig, content: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Categoría</Label>
                    <Select
                      value={qrConfig.category}
                      onValueChange={(value: any) => setQRConfig({ ...qrConfig, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="event">Eventos</SelectItem>
                        <SelectItem value="contact">Contacto</SelectItem>
                        <SelectItem value="marketing">Marketing</SelectItem>
                        <SelectItem value="inventory">Inventario</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Personalización Visual */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Personalización Visual
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="size">Tamaño (px)</Label>
                      <Input
                        id="size"
                        type="number"
                        min="100"
                        max="2000"
                        value={qrConfig.size}
                        onChange={(e) => setQRConfig({ ...qrConfig, size: Number.parseInt(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="errorLevel">Corrección de Error</Label>
                      <Select
                        value={qrConfig.errorCorrectionLevel}
                        onValueChange={(value: any) => setQRConfig({ ...qrConfig, errorCorrectionLevel: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="L">Bajo (L)</SelectItem>
                          <SelectItem value="M">Medio (M)</SelectItem>
                          <SelectItem value="Q">Alto (Q)</SelectItem>
                          <SelectItem value="H">Muy Alto (H)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="foreground">Color Principal</Label>
                      <Input
                        id="foreground"
                        type="color"
                        value={qrConfig.foregroundColor}
                        onChange={(e) => setQRConfig({ ...qrConfig, foregroundColor: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="background">Color de Fondo</Label>
                      <Input
                        id="background"
                        type="color"
                        value={qrConfig.backgroundColor}
                        onChange={(e) => setQRConfig({ ...qrConfig, backgroundColor: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Logo */}
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasLogo"
                        checked={qrConfig.hasLogo}
                        onCheckedChange={(checked) => setQRConfig({ ...qrConfig, hasLogo: checked })}
                      />
                      <Label htmlFor="hasLogo">Agregar Logo</Label>
                    </div>
                    {qrConfig.hasLogo && (
                      <div className="space-y-2">
                        <Input
                          placeholder="URL del logo"
                          value={qrConfig.logoUrl}
                          onChange={(e) => setQRConfig({ ...qrConfig, logoUrl: e.target.value })}
                        />
                        <div className="space-y-2">
                          <Label>Tamaño del Logo (%)</Label>
                          <Input
                            type="number"
                            min="10"
                            max="100"
                            value={qrConfig.logoSize}
                            onChange={(e) => setQRConfig({ ...qrConfig, logoSize: Number.parseInt(e.target.value) })}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Panel de Vista Previa */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Vista Previa
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 min-h-[300px] flex items-center justify-center bg-white">
                    {previewQR ? (
                      <img
                        src={previewQR || "/placeholder.svg"}
                        alt="QR Code Preview"
                        className="max-w-full max-h-full"
                        style={{ maxWidth: `${qrConfig.size}px`, maxHeight: `${qrConfig.size}px` }}
                      />
                    ) : (
                      <div className="text-center text-gray-500">
                        <QrCode className="h-16 w-16 mx-auto mb-2 opacity-50" />
                        <p>Vista previa del QR aparecerá aquí</p>
                        {qrConfig.content && <p className="text-sm mt-2">Generando...</p>}
                      </div>
                    )}
                  </div>

                  {previewQR && (
                    <div className="flex flex-wrap gap-2 w-full">
                      <Button variant="outline" onClick={() => downloadQR("png")} className="flex-1">
                        <Download className="mr-2 h-4 w-4" />
                        PNG
                      </Button>
                      <Button variant="outline" onClick={() => downloadQR("svg")} className="flex-1">
                        <Download className="mr-2 h-4 w-4" />
                        SVG
                      </Button>
                      <Button variant="outline" onClick={() => downloadQR("pdf")} className="flex-1">
                        <Download className="mr-2 h-4 w-4" />
                        PDF
                      </Button>
                    </div>
                  )}

                  <Button onClick={saveQR} variant="default" className="w-full" disabled={!previewQR}>
                    <Save className="mr-2 h-4 w-4" />
                    Guardar QR
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="saved" className="space-y-4">
          {/* Filtros y Búsqueda */}
          <Card>
            <CardHeader>
              <CardTitle>QR Codes Guardados</CardTitle>
              <CardDescription>Gestiona todos tus códigos QR creados</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 mb-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar QR codes..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                </div>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las categorías</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="event">Eventos</SelectItem>
                    <SelectItem value="contact">Contacto</SelectItem>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="inventory">Inventario</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los tipos</SelectItem>
                    <SelectItem value="url">URL</SelectItem>
                    <SelectItem value="text">Texto</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="phone">Teléfono</SelectItem>
                    <SelectItem value="wifi">WiFi</SelectItem>
                    <SelectItem value="vcard">vCard</SelectItem>
                    <SelectItem value="event">Evento</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Lista de QR Codes */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredQRCodes.map((qr) => (
                  <Card key={qr.id} className="relative">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <CardTitle className="text-base">{qr.name}</CardTitle>
                          <CardDescription className="text-sm">{qr.description}</CardDescription>
                        </div>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Acciones para {qr.name}</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-2">
                              <Button variant="outline" onClick={() => loadQRForEdit(qr)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                              </Button>
                              <Button variant="outline" onClick={() => duplicateQR(qr)}>
                                <Copy className="mr-2 h-4 w-4" />
                                Duplicar
                              </Button>
                              <Button variant="outline">
                                <Share className="mr-2 h-4 w-4" />
                                Compartir
                              </Button>
                              <Button variant="destructive" onClick={() => deleteQR(qr.id)}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Eliminar
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{qr.type.toUpperCase()}</Badge>
                        <Badge variant="outline">{qr.category}</Badge>
                        <Badge variant={qr.isActive ? "default" : "destructive"}>
                          {qr.isActive ? "Activo" : "Inactivo"}
                        </Badge>
                      </div>

                      <div className="text-sm text-muted-foreground">
                        <p>
                          Escaneos: <span className="font-medium">{qr.scanCount}</span>
                        </p>
                        <p>Creado: {qr.createdAt}</p>
                      </div>

                      <div className="flex items-center justify-center p-4 bg-gray-50 rounded-lg">
                        <div
                          className="w-16 h-16 rounded border-2"
                          style={{
                            backgroundColor: qr.backgroundColor,
                            borderColor: qr.foregroundColor,
                          }}
                        >
                          <QrCode className="w-full h-full p-2" style={{ color: qr.foregroundColor }} />
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1">
                          <Download className="mr-2 h-4 w-4" />
                          Descargar
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => loadQRForEdit(qr)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Ver
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredQRCodes.length === 0 && (
                <div className="text-center py-8">
                  <QrCode className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No se encontraron QR codes</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchTerm || filterCategory !== "all" || filterType !== "all"
                      ? "Intenta ajustar los filtros de búsqueda"
                      : "Crea tu primer código QR en la pestaña Generador"}
                  </p>
                  {!searchTerm && filterCategory === "all" && filterType === "all" && (
                    <Button onClick={() => setActiveTab("generator")}>
                      <Plus className="mr-2 h-4 w-4" />
                      Crear QR Code
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total QR Codes</CardTitle>
                <QrCode className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{savedQRCodes.length}</div>
                <p className="text-xs text-muted-foreground">+2 desde el mes pasado</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Escaneos</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{savedQRCodes.reduce((sum, qr) => sum + qr.scanCount, 0)}</div>
                <p className="text-xs text-muted-foreground">+15% desde la semana pasada</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">QR Activos</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{savedQRCodes.filter((qr) => qr.isActive).length}</div>
                <p className="text-xs text-muted-foreground">
                  {Math.round((savedQRCodes.filter((qr) => qr.isActive).length / savedQRCodes.length) * 100)}% del total
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Más Escaneado</CardTitle>
                <Sparkles className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.max(...savedQRCodes.map((qr) => qr.scanCount))}</div>
                <p className="text-xs text-muted-foreground">
                  {savedQRCodes.find((qr) => qr.scanCount === Math.max(...savedQRCodes.map((q) => q.scanCount)))
                    ?.name || "N/A"}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Gráfico de escaneos por categoría */}
          <Card>
            <CardHeader>
              <CardTitle>Escaneos por Categoría</CardTitle>
              <CardDescription>Distribución de escaneos según el tipo de QR</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {["marketing", "contact", "event", "general"].map((category) => {
                  const categoryQRs = savedQRCodes.filter((qr) => qr.category === category)
                  const totalScans = categoryQRs.reduce((sum, qr) => sum + qr.scanCount, 0)
                  const maxScans = Math.max(...savedQRCodes.map((qr) => qr.scanCount))
                  const percentage = maxScans > 0 ? (totalScans / maxScans) * 100 : 0

                  return (
                    <div key={category} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="capitalize">{category}</span>
                        <span>{totalScans} escaneos</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Canvas oculto para procesamiento de imágenes */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  )
}
