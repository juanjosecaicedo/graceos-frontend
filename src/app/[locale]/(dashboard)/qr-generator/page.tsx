"use client"

import {useState, useRef} from "react"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {Textarea} from "@/components/ui/textarea"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {Badge} from "@/components/ui/badge"
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs"
import {Switch} from "@/components/ui/switch"
import {Slider} from "@/components/ui/slider"
import {Separator} from "@/components/ui/separator"
import {toast} from "sonner"
import QRCode from "qrcode"
import {
  Download,
  Copy,
  QrCode,
  Wifi,
  Mail,
  Phone,
  Calendar,
  User,
  Link,
  FileText,
  Save,
  History,
  Trash2,
} from "lucide-react"

interface SavedQR {
  id: string
  name: string
  type: string
  content: string
  qrCode: string
  createdAt: string
  settings: QRSettings
}

interface QRSettings {
  size: number
  bgColor: string
  fgColor: string
  errorLevel: string
  hasLogo: boolean
  logoUrl: string
  logoSize: number
  dotStyle: string
  cornerStyle: string
  hasFrame: boolean
  frameText: string
  frameColor: string
  hasGradient: boolean
  gradientType: string
  gradientDirection: string
  gradientStartColor: string
  gradientEndColor: string
  margin: number
  borderRadius: number
}

const QRGenerator = () => {
  const [qrText, setQrText] = useState("")
  const [qrCode, setQrCode] = useState("")
  const [qrType, setQrType] = useState("text")
  const [savedQRs, setSavedQRs] = useState<SavedQR[]>([])
  const [showSaved, setShowSaved] = useState(false)
  const qrCodeRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(false)

  // Configuraciones avanzadas de QR
  const [qrSettings, setQrSettings] = useState<QRSettings>({
    size: 256,
    bgColor: "#FFFFFF",
    fgColor: "#000000",
    errorLevel: "M",
    hasLogo: false,
    logoUrl: "",
    logoSize: 60,
    dotStyle: "square",
    cornerStyle: "square",
    hasFrame: false,
    frameText: "",
    frameColor: "#000000",
    hasGradient: false,
    gradientType: "linear",
    gradientDirection: "to-right",
    gradientStartColor: "#000000",
    gradientEndColor: "#666666",
    margin: 1,
    borderRadius: 0,
  })

  // Estados para diferentes tipos de QR
  const [urlData, setUrlData] = useState({url: ""})
  const [emailData, setEmailData] = useState({email: "", subject: "", body: ""})
  const [phoneData, setPhoneData] = useState({phone: ""})
  const [wifiData, setWifiData] = useState({ssid: "", password: "", security: "WPA", hidden: false})
  const [vCardData, setVCardData] = useState({
    firstName: "",
    lastName: "",
    organization: "",
    title: "",
    phone: "",
    email: "",
    website: "",
    address: "",
  })
  const [eventData, setEventData] = useState({
    title: "",
    description: "",
    location: "",
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
  })

  const generateQrContent = () => {
    switch (qrType) {
      case "url":
        return urlData.url
      case "email":
        return `mailto:${emailData.email}?subject=${encodeURIComponent(emailData.subject)}&body=${encodeURIComponent(emailData.body)}`
      case "phone":
        return `tel:${phoneData.phone}`
      case "wifi":
        return `WIFI:T:${wifiData.security};S:${wifiData.ssid};P:${wifiData.password};H:${wifiData.hidden ? "true" : "false"};;`
      case "vcard":
        return `BEGIN:VCARD
VERSION:3.0
FN:${vCardData.firstName} ${vCardData.lastName}
ORG:${vCardData.organization}
TITLE:${vCardData.title}
TEL:${vCardData.phone}
EMAIL:${vCardData.email}
URL:${vCardData.website}
ADR:${vCardData.address}
END:VCARD`
      case "event":
        const startDateTime = `${eventData.startDate}T${eventData.startTime}:00`
        const endDateTime = eventData.endDate && eventData.endTime ? `${eventData.endDate}T${eventData.endTime}:00` : ""
        return `BEGIN:VEVENT
SUMMARY:${eventData.title}
DESCRIPTION:${eventData.description}
LOCATION:${eventData.location}
DTSTART:${startDateTime.replace(/[-:]/g, "")}
${endDateTime ? `DTEND:${endDateTime.replace(/[-:]/g, "")}` : ""}
END:VEVENT`
      case "text":
      default:
        return qrText
    }
  }

  const generateQrCode = async () => {
    try {
      const content = generateQrContent()
      if (!content.trim()) {
        toast.error("Por favor, completa la información requerida")
        return
      }

      // Configurar colores (gradiente si está habilitado)
      let fgColor = qrSettings.fgColor
      if (qrSettings.hasGradient) {
        // Para gradientes, usamos el color de inicio
        fgColor = qrSettings.gradientStartColor
      }
      //@ts-ignore
      const qrCodeDataUrl = await QRCode.toDataURL(content, {
        width: qrSettings.size,
        height: qrSettings.size,
        margin: qrSettings.margin,
        errorCorrectionLevel: qrSettings.errorLevel as any,
        color: {
          dark: fgColor,
          light: qrSettings.bgColor,
        },
      })

      //@ts-ignore
      setQrCode(qrCodeDataUrl)
      toast.success("Código QR generado exitosamente")
    } catch (error) {
      console.error("Error generating QR code:", error)
      toast.error("Error al generar el código QR", {
        description: "Por favor verifica la información e intenta nuevamente.",
      })
    }
  }

  const saveQrCode = async () => {

    try {
      setLoading(true)
      if (!qrCode) {
        toast.error("Genera un código QR primero")
        return
      }

      const qrName = prompt("Nombre para guardar el código QR:")
      if (!qrName) return

      const newQR =  {
        name: qrName,
        type: qrType,
        content: generateQrContent(),
        qrCode: qrCode,
        createdAt: new Date().toISOString(),
        settings: {...qrSettings},
      }

      const response = await fetch("/api/qr-codes", {
        method: "POST",
        body: JSON.stringify(newQR),
      })

      if (!response.ok) {
        throw new Error("Error al guardar el código QR")
      }
      const json = await response.json()
      if (json.error) {
        throw new Error(json.error)
      }

      const saved = [...savedQRs, json]
      setSavedQRs(saved)

      toast.success("Código QR guardado exitosamente")
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error al guardar el código QR")
    } finally {
      setLoading(false)
    }
  }

  const loadSavedQRs = async () => {
    const params = new URLSearchParams({
      perPage: "100",
    })

    const response = await fetch(`api/qr-codes?${params}`)
    try {
      setLoading(true)
      if (!response.ok) {
        throw new Error("Error al cargar los códigos QR guardados")
      }
      const json = await response.json()
      if (json.error) {
        throw new Error(json.error)
      }
      setSavedQRs(json.data || [])
      setShowSaved(true)

    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error al cargar los códigos QR guardados")
    } finally {
      setLoading(false)
    }
  }

  const loadQrCode = (savedQR: SavedQR) => {
    setQrCode(savedQR.qrCode)
    setQrType(savedQR.type)
    setQrSettings(savedQR.settings)
    setShowSaved(false)
    toast.success(`Código QR "${savedQR.name}" cargado`)
  }

  const deleteQrCode = (id: string) => {
    const updated = savedQRs.filter((qr) => qr.id !== id)
    setSavedQRs(updated)
    localStorage.setItem("savedQRs", JSON.stringify(updated))
    toast.success("Código QR eliminado")
  }

  const handleDownload = () => {
    if (qrCode) {
      const link = document.createElement("a")
      link.href = qrCode
      link.download = `qrcode-${qrType}-${Date.now()}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast.success("Código QR descargado exitosamente")
    } else {
      toast.warning("No hay código QR generado")
    }
  }

  const handleCopy = async () => {
    if (qrCode) {
      try {
        const response = await fetch(qrCode)
        const blob = await response.blob()
        await navigator.clipboard.write([
          new ClipboardItem({
            [blob.type]: blob,
          }),
        ])
        toast.success("Código QR copiado al portapapeles")
      } catch (error) {
        navigator.clipboard.writeText(qrCode)
        toast.success("URL del código QR copiada al portapapeles")
      }
    }
  }

  const getQRTypeIcon = (type: string) => {
    switch (type) {
      case "url":
        return <Link className="h-4 w-4"/>
      case "email":
        return <Mail className="h-4 w-4"/>
      case "phone":
        return <Phone className="h-4 w-4"/>
      case "wifi":
        return <Wifi className="h-4 w-4"/>
      case "vcard":
        return <User className="h-4 w-4"/>
      case "event":
        return <Calendar className="h-4 w-4"/>
      case "text":
      default:
        return <FileText className="h-4 w-4"/>
    }
  }

  const renderQRForm = () => {
    switch (qrType) {
      case "url":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="url">URL del sitio web</Label>
              <Input
                id="url"
                type="url"
                placeholder="https://ejemplo.com"
                value={urlData.url}
                onChange={(e) => setUrlData({url: e.target.value})}
              />
            </div>
          </div>
        )

      case "email":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Correo electrónico</Label>
              <Input
                id="email"
                type="email"
                placeholder="ejemplo@correo.com"
                value={emailData.email}
                onChange={(e) => setEmailData({...emailData, email: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Asunto (opcional)</Label>
              <Input
                id="subject"
                placeholder="Asunto del correo"
                value={emailData.subject}
                onChange={(e) => setEmailData({...emailData, subject: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="body">Mensaje (opcional)</Label>
              <Textarea
                id="body"
                placeholder="Mensaje del correo"
                value={emailData.body}
                onChange={(e) => setEmailData({...emailData, body: e.target.value})}
              />
            </div>
          </div>
        )

      case "phone":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Número de teléfono</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1234567890"
                value={phoneData.phone}
                onChange={(e) => setPhoneData({phone: e.target.value})}
              />
            </div>
          </div>
        )

      case "wifi":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ssid">Nombre de la red (SSID)</Label>
              <Input
                id="ssid"
                placeholder="Mi_WiFi"
                value={wifiData.ssid}
                onChange={(e) => setWifiData({...wifiData, ssid: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wifi-password">Contraseña</Label>
              <Input
                id="wifi-password"
                type="password"
                placeholder="Contraseña de WiFi"
                value={wifiData.password}
                onChange={(e) => setWifiData({...wifiData, password: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="security">Tipo de seguridad</Label>
              <Select
                value={wifiData.security}
                onValueChange={(value) => setWifiData({...wifiData, security: value})}
              >
                <SelectTrigger>
                  <SelectValue/>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WPA">WPA/WPA2</SelectItem>
                  <SelectItem value="WEP">WEP</SelectItem>
                  <SelectItem value="nopass">Sin contraseña</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="hidden"
                checked={wifiData.hidden}
                onCheckedChange={(checked) => setWifiData({...wifiData, hidden: checked})}
              />
              <Label htmlFor="hidden">Red oculta</Label>
            </div>
          </div>
        )

      case "vcard":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Nombre</Label>
                <Input
                  id="firstName"
                  placeholder="Juan"
                  value={vCardData.firstName}
                  onChange={(e) => setVCardData({...vCardData, firstName: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Apellido</Label>
                <Input
                  id="lastName"
                  placeholder="Pérez"
                  value={vCardData.lastName}
                  onChange={(e) => setVCardData({...vCardData, lastName: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization">Organización</Label>
              <Input
                id="organization"
                placeholder="Iglesia Central"
                value={vCardData.organization}
                onChange={(e) => setVCardData({...vCardData, organization: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Cargo</Label>
              <Input
                id="title"
                placeholder="Pastor"
                value={vCardData.title}
                onChange={(e) => setVCardData({...vCardData, title: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vcard-phone">Teléfono</Label>
                <Input
                  id="vcard-phone"
                  type="tel"
                  placeholder="+1234567890"
                  value={vCardData.phone}
                  onChange={(e) => setVCardData({...vCardData, phone: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vcard-email">Email</Label>
                <Input
                  id="vcard-email"
                  type="email"
                  placeholder="juan@iglesia.com"
                  value={vCardData.email}
                  onChange={(e) => setVCardData({...vCardData, email: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">Sitio web</Label>
              <Input
                id="website"
                type="url"
                placeholder="https://iglesia.com"
                value={vCardData.website}
                onChange={(e) => setVCardData({...vCardData, website: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Dirección</Label>
              <Textarea
                id="address"
                placeholder="Calle 123, Ciudad, País"
                value={vCardData.address}
                onChange={(e) => setVCardData({...vCardData, address: e.target.value})}
              />
            </div>
          </div>
        )

      case "event":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="event-title">Título del evento</Label>
              <Input
                id="event-title"
                placeholder="Conferencia Anual"
                value={eventData.title}
                onChange={(e) => setEventData({...eventData, title: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-description">Descripción</Label>
              <Textarea
                id="event-description"
                placeholder="Descripción del evento"
                value={eventData.description}
                onChange={(e) => setEventData({...eventData, description: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-location">Ubicación</Label>
              <Input
                id="event-location"
                placeholder="Iglesia Central"
                value={eventData.location}
                onChange={(e) => setEventData({...eventData, location: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-date">Fecha de inicio</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={eventData.startDate}
                  onChange={(e) => setEventData({...eventData, startDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="start-time">Hora de inicio</Label>
                <Input
                  id="start-time"
                  type="time"
                  value={eventData.startTime}
                  onChange={(e) => setEventData({...eventData, startTime: e.target.value})}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="end-date">Fecha de fin (opcional)</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={eventData.endDate}
                  onChange={(e) => setEventData({...eventData, endDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-time">Hora de fin (opcional)</Label>
                <Input
                  id="end-time"
                  type="time"
                  value={eventData.endTime}
                  onChange={(e) => setEventData({...eventData, endTime: e.target.value})}
                />
              </div>
            </div>
          </div>
        )

      case "text":
      default:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="qr-text">Texto a codificar</Label>
              <Textarea
                id="qr-text"
                placeholder="Escribe aquí el texto que quieres convertir en código QR..."
                value={qrText}
                onChange={(e) => setQrText(e.target.value)}
                rows={4}
              />
            </div>
          </div>
        )
    }
  }

  if (showSaved) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <History className="h-8 w-8"/>
            <h1 className="text-3xl font-bold">Códigos QR Guardados</h1>
          </div>
          <Button onClick={() => setShowSaved(false)} variant="outline">
            Volver al Generador
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {savedQRs.map((savedQR) => (
            <Card key={savedQR.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{savedQR.name}</CardTitle>
                  <Badge variant="outline">
                    {getQRTypeIcon(savedQR.type)}
                    <span className="ml-1 capitalize">{savedQR.type}</span>
                  </Badge>
                </div>
                <CardDescription>Creado: {new Date(savedQR.createdAt).toLocaleDateString()}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-center">
                  <img
                    src={savedQR.qrCode || "/placeholder.svg"}
                    alt={`QR Code: ${savedQR.name}`}
                    className="w-32 h-32 border rounded"
                  />
                </div>
                <div className="flex space-x-2">
                  <Button size="sm" onClick={() => loadQrCode(savedQR)} className="flex-1">
                    Cargar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const link = document.createElement("a")
                      link.href = savedQR.qrCode
                      link.download = `${savedQR.name}.png`
                      link.click()
                    }}
                  >
                    <Download className="h-4 w-4"/>
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => deleteQrCode(savedQR.id)}>
                    <Trash2 className="h-4 w-4"/>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {savedQRs.length === 0 && (
          <div className="text-center py-12">
            <QrCode className="mx-auto h-12 w-12 text-muted-foreground"/>
            <h3 className="mt-4 text-lg font-semibold">No hay códigos QR guardados</h3>
            <p className="text-muted-foreground">Crea y guarda códigos QR para acceder a ellos más tarde</p>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <QrCode className="h-8 w-8"/>
          <h1 className="text-3xl font-bold">Generador de Códigos QR</h1>
        </div>
        <div className="flex space-x-2">
          <Button onClick={loadSavedQRs} variant="outline">
            <History className="mr-2 h-4 w-4"/>
            Ver Guardados ({savedQRs.length})
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Panel de configuración */}
        <Card>
          <CardHeader>
            <CardTitle>Configuración del Código QR</CardTitle>
            <CardDescription>Personaliza tu código QR según tus necesidades</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Selector de tipo */}
            <div className="space-y-2">
              <Label>Tipo de código QR</Label>
              <Select value={qrType} onValueChange={setQrType}>
                <SelectTrigger>
                  <SelectValue/>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4"/>
                      <span>Texto</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="url">
                    <div className="flex items-center space-x-2">
                      <Link className="h-4 w-4"/>
                      <span>URL/Sitio Web</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="email">
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4"/>
                      <span>Email</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="phone">
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4"/>
                      <span>Teléfono</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="wifi">
                    <div className="flex items-center space-x-2">
                      <Wifi className="h-4 w-4"/>
                      <span>WiFi</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="vcard">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4"/>
                      <span>Tarjeta de Contacto</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="event">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4"/>
                      <span>Evento</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Formulario dinámico según el tipo */}
            {renderQRForm()}

            {/* Configuración de diseño */}
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Básico</TabsTrigger>
                <TabsTrigger value="design">Diseño</TabsTrigger>
                <TabsTrigger value="advanced">Avanzado</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Tamaño: {qrSettings.size}px</Label>
                    <Slider
                      value={[qrSettings.size]}
                      onValueChange={([value]) => setQrSettings({...qrSettings, size: value})}
                      min={100}
                      max={1000}
                      step={10}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Corrección de errores</Label>
                    <Select
                      value={qrSettings.errorLevel}
                      onValueChange={(value) => setQrSettings({...qrSettings, errorLevel: value})}
                    >
                      <SelectTrigger>
                        <SelectValue/>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="L">Baja (7%)</SelectItem>
                        <SelectItem value="M">Media (15%)</SelectItem>
                        <SelectItem value="Q">Alta (25%)</SelectItem>
                        <SelectItem value="H">Muy Alta (30%)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Margen: {qrSettings.margin}</Label>
                    <Slider
                      value={[qrSettings.margin]}
                      onValueChange={([value]) => setQrSettings({...qrSettings, margin: value})}
                      min={0}
                      max={10}
                      step={1}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="design" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Color del código</Label>
                    <div className="flex space-x-2">
                      <Input
                        type="color"
                        value={qrSettings.fgColor}
                        onChange={(e) => setQrSettings({...qrSettings, fgColor: e.target.value})}
                        className="w-16 h-10"
                      />
                      <Input
                        type="text"
                        value={qrSettings.fgColor}
                        onChange={(e) => setQrSettings({...qrSettings, fgColor: e.target.value})}
                        placeholder="#000000"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Color de fondo</Label>
                    <div className="flex space-x-2">
                      <Input
                        type="color"
                        value={qrSettings.bgColor}
                        onChange={(e) => setQrSettings({...qrSettings, bgColor: e.target.value})}
                        className="w-16 h-10"
                      />
                      <Input
                        type="text"
                        value={qrSettings.bgColor}
                        onChange={(e) => setQrSettings({...qrSettings, bgColor: e.target.value})}
                        placeholder="#FFFFFF"
                      />
                    </div>
                  </div>
                </div>

                <Separator/>

                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={qrSettings.hasGradient}
                      onCheckedChange={(checked) => setQrSettings({...qrSettings, hasGradient: checked})}
                    />
                    <Label>Usar gradiente</Label>
                  </div>

                  {qrSettings.hasGradient && (
                    <div className="space-y-4 pl-6 border-l-2 border-muted">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Color inicial</Label>
                          <Input
                            type="color"
                            value={qrSettings.gradientStartColor}
                            onChange={(e) => setQrSettings({...qrSettings, gradientStartColor: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Color final</Label>
                          <Input
                            type="color"
                            value={qrSettings.gradientEndColor}
                            onChange={(e) => setQrSettings({...qrSettings, gradientEndColor: e.target.value})}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Dirección del gradiente</Label>
                        <Select
                          value={qrSettings.gradientDirection}
                          onValueChange={(value) => setQrSettings({...qrSettings, gradientDirection: value})}
                        >
                          <SelectTrigger>
                            <SelectValue/>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="to-right">Horizontal →</SelectItem>
                            <SelectItem value="to-bottom">Vertical ↓</SelectItem>
                            <SelectItem value="diagonal">Diagonal ↘</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                </div>

                <Separator/>

                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={qrSettings.hasFrame}
                      onCheckedChange={(checked) => setQrSettings({...qrSettings, hasFrame: checked})}
                    />
                    <Label>Agregar marco</Label>
                  </div>

                  {qrSettings.hasFrame && (
                    <div className="space-y-4 pl-6 border-l-2 border-muted">
                      <div className="space-y-2">
                        <Label>Texto del marco</Label>
                        <Input
                          value={qrSettings.frameText}
                          onChange={(e) => setQrSettings({...qrSettings, frameText: e.target.value})}
                          placeholder="Escanea aquí"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Color del marco</Label>
                        <Input
                          type="color"
                          value={qrSettings.frameColor}
                          onChange={(e) => setQrSettings({...qrSettings, frameColor: e.target.value})}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="advanced" className="space-y-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Estilo de puntos</Label>
                    <Select
                      value={qrSettings.dotStyle}
                      onValueChange={(value) => setQrSettings({...qrSettings, dotStyle: value})}
                    >
                      <SelectTrigger>
                        <SelectValue/>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="square">Cuadrados</SelectItem>
                        <SelectItem value="rounded">Redondeados</SelectItem>
                        <SelectItem value="dots">Círculos</SelectItem>
                        <SelectItem value="classy">Elegante</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Estilo de esquinas</Label>
                    <Select
                      value={qrSettings.cornerStyle}
                      onValueChange={(value) => setQrSettings({...qrSettings, cornerStyle: value})}
                    >
                      <SelectTrigger>
                        <SelectValue/>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="square">Cuadradas</SelectItem>
                        <SelectItem value="rounded">Redondeadas</SelectItem>
                        <SelectItem value="extra-rounded">Muy redondeadas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator/>

                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={qrSettings.hasLogo}
                        onCheckedChange={(checked) => setQrSettings({...qrSettings, hasLogo: checked})}
                      />
                      <Label>Agregar logo</Label>
                    </div>

                    {qrSettings.hasLogo && (
                      <div className="space-y-4 pl-6 border-l-2 border-muted">
                        <div className="space-y-2">
                          <Label>URL del logo</Label>
                          <Input
                            type="url"
                            value={qrSettings.logoUrl}
                            onChange={(e) => setQrSettings({...qrSettings, logoUrl: e.target.value})}
                            placeholder="https://ejemplo.com/logo.png"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Tamaño del logo: {qrSettings.logoSize}%</Label>
                          <Slider
                            value={[qrSettings.logoSize]}
                            onValueChange={([value]) => setQrSettings({...qrSettings, logoSize: value})}
                            min={10}
                            max={100}
                            step={5}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex space-x-2">
              <Button onClick={generateQrCode} className="flex-1" size="lg">
                <QrCode className="mr-2 h-5 w-5"/>
                Generar Código QR
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Panel de vista previa */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>Vista Previa</span>
              {qrType && (
                <Badge variant="outline" className="ml-2">
                  {getQRTypeIcon(qrType)}
                  <span className="ml-1 capitalize">{qrType}</span>
                </Badge>
              )}
            </CardTitle>
            <CardDescription>Tu código QR aparecerá aquí</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-4">
            {qrCode ? (
              <>
                <div className="p-4 bg-white rounded-lg shadow-sm border">
                  <img
                    src={qrCode || "/placeholder.svg"}
                    alt="Código QR generado"
                    className="max-w-full h-auto"
                    style={{maxWidth: "300px", height: "auto"}}
                  />
                </div>
                <div className="flex space-x-2">
                  <Button onClick={handleDownload} variant="default">
                    <Download className="mr-2 h-4 w-4"/>
                    Descargar
                  </Button>
                  <Button onClick={handleCopy} variant="outline">
                    <Copy className="mr-2 h-4 w-4"/>
                    Copiar
                  </Button>
                  <Button onClick={saveQrCode} variant="outline">
                    <Save className="mr-2 h-4 w-4"/>
                    Guardar
                  </Button>
                </div>
                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Tamaño: {qrSettings.size}x{qrSettings.size} píxeles
                  </p>
                  <p className="text-sm text-muted-foreground">Corrección de errores: {qrSettings.errorLevel}</p>
                  {qrSettings.hasGradient && (
                    <p className="text-sm text-muted-foreground">Con gradiente {qrSettings.gradientDirection}</p>
                  )}
                  {qrSettings.hasLogo && (
                    <p className="text-sm text-muted-foreground">Con logo ({qrSettings.logoSize}%)</p>
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                <QrCode className="h-16 w-16 mb-4 opacity-50"/>
                <p>Configura los datos y genera tu código QR</p>
                <p className="text-xs mt-2">Personaliza el diseño en las pestañas superiores</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default QRGenerator
