'use client'

import { useState, useMemo } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import QRCode, { type QRCodeErrorCorrectionLevel } from "qrcode"
import {
  Download, Copy, QrCode, Wifi, Mail, Phone,
  Calendar, User, Link, FileText, Save,
} from "lucide-react"
import { QrCodeResource, QRSettings, DEFAULT_QR_SETTINGS } from "@/modules/qr-codes/types"
import { useMyQrCodes } from "../hooks/useQrCodesQueries"
import { useQrCodesMutations } from "../hooks/useQrCodesMutations"
import { SaveQrDialog } from "./save-qr-dialog"
import { SavedQrGrid } from "./saved-qr-grid"

export default function QrGeneratorContent() {
  const [qr_text, set_qr_text] = useState("")
  const [qr_code, set_qr_code] = useState("")
  const [qr_type, set_qr_type] = useState("text")
  const [qr_settings, set_qr_settings] = useState<QRSettings>(DEFAULT_QR_SETTINGS)

  // Save dialog state
  const [is_save_open, set_is_save_open] = useState(false)
  const [save_name, set_save_name] = useState("")
  const [editing_id, set_editing_id] = useState<string | null>(null)

  // Form data states (snake_case for consistency, not sent to API directly)
  const [url_data, set_url_data] = useState({ url: "" })
  const [email_data, set_email_data] = useState({ email: "", subject: "", body: "" })
  const [phone_data, set_phone_data] = useState({ phone: "" })
  const [wifi_data, set_wifi_data] = useState({ ssid: "", password: "", security: "WPA", hidden: false })
  const [vcard_data, set_vcard_data] = useState({
    first_name: "", last_name: "", organization: "",
    title: "", phone: "", email: "", website: "", address: "",
  })
  const [event_data, set_event_data] = useState({
    title: "", description: "", location: "",
    start_date: "", end_date: "", start_time: "", end_time: "",
  })

  const { data, isLoading: is_list_loading } = useMyQrCodes({}, { staleTime: 60 * 1000 })
  const qr_codes = useMemo(() => data?.data ?? [], [data])

  const { create, update, destroy, isLoading: is_mutating } = useQrCodesMutations()

  const generate_content = (): string => {
    switch (qr_type) {
      case "url": return url_data.url
      case "email":
        return `mailto:${email_data.email}?subject=${encodeURIComponent(email_data.subject)}&body=${encodeURIComponent(email_data.body)}`
      case "phone": return `tel:${phone_data.phone}`
      case "wifi":
        return `WIFI:T:${wifi_data.security};S:${wifi_data.ssid};P:${wifi_data.password};H:${wifi_data.hidden ? "true" : "false"};;`
      case "vcard":
        return `BEGIN:VCARD\nVERSION:3.0\nFN:${vcard_data.first_name} ${vcard_data.last_name}\nORG:${vcard_data.organization}\nTITLE:${vcard_data.title}\nTEL:${vcard_data.phone}\nEMAIL:${vcard_data.email}\nURL:${vcard_data.website}\nADR:${vcard_data.address}\nEND:VCARD`
      case "event": {
        const start = `${event_data.start_date}T${event_data.start_time}:00`
        const end = event_data.end_date && event_data.end_time ? `${event_data.end_date}T${event_data.end_time}:00` : ""
        return `BEGIN:VEVENT\nSUMMARY:${event_data.title}\nDESCRIPTION:${event_data.description}\nLOCATION:${event_data.location}\nDTSTART:${start.replace(/[-:]/g, "")}\n${end ? `DTEND:${end.replace(/[-:]/g, "")}\n` : ""}END:VEVENT`
      }
      default: return qr_text
    }
  }

  const generate_qr_code = async () => {
    const content = generate_content()
    if (!content.trim()) {
      toast.error("Por favor, completa la información requerida")
      return
    }
    try {
      const fg = qr_settings.has_gradient ? qr_settings.gradient_start_color : qr_settings.fg_color
      const data_url = await QRCode.toDataURL(content, {
        width: qr_settings.size,
        margin: qr_settings.margin,
        errorCorrectionLevel: qr_settings.error_level as QRCodeErrorCorrectionLevel,
        color: { dark: fg, light: qr_settings.bg_color },
      })
      set_qr_code(data_url)
      toast.success("Código QR generado")
    } catch {
      toast.error("Error al generar el código QR")
    }
  }

  const open_save_dialog = () => {
    if (!qr_code) { toast.error("Genera un código QR primero"); return }
    set_save_name("")
    set_editing_id(null)
    set_is_save_open(true)
  }

  const handle_save = async () => {
    if (!save_name.trim()) return
    const payload = {
      name: save_name,
      type: qr_type,
      content: generate_content(),
      qr_code: qr_code,
      settings: qr_settings,
    }
    if (editing_id) {
      await update.mutateAsync({ id: editing_id, ...payload })
    } else {
      await create.mutateAsync(payload)
    }
    set_is_save_open(false)
  }

  const load_qr = (qr: QrCodeResource) => {
    const a = qr.attributes
    set_qr_type(a.type)
    set_qr_code(a.qr_code ?? "")
    set_qr_settings(a.settings ?? DEFAULT_QR_SETTINGS)
    const content = a.content ?? ""
    if (a.type === "url") set_url_data({ url: content })
    else if (a.type === "phone") set_phone_data({ phone: content.replace("tel:", "") })
    else set_qr_text(content)
    toast.success(`"${a.name}" cargado en el editor`)
  }

  const edit_qr = (qr: QrCodeResource) => {
    load_qr(qr)
    set_save_name(qr.attributes.name)
    set_editing_id(qr.id)
    set_is_save_open(true)
  }

  const handle_download = () => {
    if (!qr_code) { toast.warning("No hay código QR generado"); return }
    const link = document.createElement("a")
    link.href = qr_code
    link.download = `qr-${qr_type}-${Date.now()}.png`
    link.click()
    toast.success("Código QR descargado")
  }

  const handle_copy = async () => {
    if (!qr_code) return
    try {
      const res = await fetch(qr_code)
      const blob = await res.blob()
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })])
      toast.success("Código QR copiado al portapapeles")
    } catch {
      navigator.clipboard.writeText(qr_code)
      toast.success("URL del código QR copiada")
    }
  }

  const get_type_icon = (type: string) => {
    const icons: Record<string, React.ReactNode> = {
      url: <Link className="h-4 w-4" />, email: <Mail className="h-4 w-4" />,
      phone: <Phone className="h-4 w-4" />, wifi: <Wifi className="h-4 w-4" />,
      vcard: <User className="h-4 w-4" />, event: <Calendar className="h-4 w-4" />,
      text: <FileText className="h-4 w-4" />,
    }
    return icons[type] ?? <FileText className="h-4 w-4" />
  }

  const render_form = () => {
    switch (qr_type) {
      case "url": return (
        <div className="space-y-2">
          <Label>URL del sitio web</Label>
          <Input type="url" placeholder="https://ejemplo.com" value={url_data.url}
            onChange={(e) => set_url_data({ url: e.target.value })} />
        </div>
      )
      case "email": return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Correo electrónico</Label>
            <Input type="email" placeholder="ejemplo@correo.com" value={email_data.email}
              onChange={(e) => set_email_data({ ...email_data, email: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Asunto (opcional)</Label>
            <Input placeholder="Asunto del correo" value={email_data.subject}
              onChange={(e) => set_email_data({ ...email_data, subject: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Mensaje (opcional)</Label>
            <Textarea placeholder="Mensaje del correo" value={email_data.body}
              onChange={(e) => set_email_data({ ...email_data, body: e.target.value })} />
          </div>
        </div>
      )
      case "phone": return (
        <div className="space-y-2">
          <Label>Número de teléfono</Label>
          <Input type="tel" placeholder="+1234567890" value={phone_data.phone}
            onChange={(e) => set_phone_data({ phone: e.target.value })} />
        </div>
      )
      case "wifi": return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Nombre de la red (SSID)</Label>
            <Input placeholder="Mi_WiFi" value={wifi_data.ssid}
              onChange={(e) => set_wifi_data({ ...wifi_data, ssid: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Contraseña</Label>
            <Input type="password" placeholder="Contraseña de WiFi" value={wifi_data.password}
              onChange={(e) => set_wifi_data({ ...wifi_data, password: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Tipo de seguridad</Label>
            <Select value={wifi_data.security} onValueChange={(v) => set_wifi_data({ ...wifi_data, security: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="WPA">WPA/WPA2</SelectItem>
                <SelectItem value="WEP">WEP</SelectItem>
                <SelectItem value="nopass">Sin contraseña</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={wifi_data.hidden} onCheckedChange={(v) => set_wifi_data({ ...wifi_data, hidden: v })} />
            <Label>Red oculta</Label>
          </div>
        </div>
      )
      case "vcard": return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nombre</Label>
              <Input placeholder="Juan" value={vcard_data.first_name}
                onChange={(e) => set_vcard_data({ ...vcard_data, first_name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Apellido</Label>
              <Input placeholder="Pérez" value={vcard_data.last_name}
                onChange={(e) => set_vcard_data({ ...vcard_data, last_name: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Organización</Label>
            <Input placeholder="Iglesia Central" value={vcard_data.organization}
              onChange={(e) => set_vcard_data({ ...vcard_data, organization: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Cargo</Label>
            <Input placeholder="Pastor" value={vcard_data.title}
              onChange={(e) => set_vcard_data({ ...vcard_data, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Teléfono</Label>
              <Input type="tel" placeholder="+1234567890" value={vcard_data.phone}
                onChange={(e) => set_vcard_data({ ...vcard_data, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" placeholder="juan@iglesia.com" value={vcard_data.email}
                onChange={(e) => set_vcard_data({ ...vcard_data, email: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Sitio web</Label>
            <Input type="url" placeholder="https://iglesia.com" value={vcard_data.website}
              onChange={(e) => set_vcard_data({ ...vcard_data, website: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Dirección</Label>
            <Textarea placeholder="Calle 123, Ciudad, País" value={vcard_data.address}
              onChange={(e) => set_vcard_data({ ...vcard_data, address: e.target.value })} />
          </div>
        </div>
      )
      case "event": return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Título del evento</Label>
            <Input placeholder="Conferencia Anual" value={event_data.title}
              onChange={(e) => set_event_data({ ...event_data, title: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Descripción</Label>
            <Textarea placeholder="Descripción del evento" value={event_data.description}
              onChange={(e) => set_event_data({ ...event_data, description: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Ubicación</Label>
            <Input placeholder="Iglesia Central" value={event_data.location}
              onChange={(e) => set_event_data({ ...event_data, location: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Fecha inicio</Label>
              <Input type="date" value={event_data.start_date}
                onChange={(e) => set_event_data({ ...event_data, start_date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Hora inicio</Label>
              <Input type="time" value={event_data.start_time}
                onChange={(e) => set_event_data({ ...event_data, start_time: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Fecha fin (opcional)</Label>
              <Input type="date" value={event_data.end_date}
                onChange={(e) => set_event_data({ ...event_data, end_date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Hora fin (opcional)</Label>
              <Input type="time" value={event_data.end_time}
                onChange={(e) => set_event_data({ ...event_data, end_time: e.target.value })} />
            </div>
          </div>
        </div>
      )
      default: return (
        <div className="space-y-2">
          <Label>Texto a codificar</Label>
          <Textarea placeholder="Escribe el texto que quieres convertir en código QR..."
            value={qr_text} onChange={(e) => set_qr_text(e.target.value)} rows={4} />
        </div>
      )
    }
  }

  return (
    <div className="space-y-6">
      {/* Generator + Preview */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Config panel */}
        <Card>
          <CardHeader>
            <CardTitle>Configuración del Código QR</CardTitle>
            <CardDescription>Personaliza tu código QR según tus necesidades</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Tipo de código QR</Label>
              <Select value={qr_type} onValueChange={set_qr_type}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[
                    { value: "text", label: "Texto", icon: <FileText className="h-4 w-4" /> },
                    { value: "url", label: "URL/Sitio Web", icon: <Link className="h-4 w-4" /> },
                    { value: "email", label: "Email", icon: <Mail className="h-4 w-4" /> },
                    { value: "phone", label: "Teléfono", icon: <Phone className="h-4 w-4" /> },
                    { value: "wifi", label: "WiFi", icon: <Wifi className="h-4 w-4" /> },
                    { value: "vcard", label: "Tarjeta de Contacto", icon: <User className="h-4 w-4" /> },
                    { value: "event", label: "Evento", icon: <Calendar className="h-4 w-4" /> },
                  ].map(({ value, label, icon }) => (
                    <SelectItem key={value} value={value}>
                      <div className="flex items-center gap-2">{icon}<span>{label}</span></div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {render_form()}

            <Tabs defaultValue="basic">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Básico</TabsTrigger>
                <TabsTrigger value="design">Diseño</TabsTrigger>
                <TabsTrigger value="advanced">Avanzado</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label>Tamaño: {qr_settings.size}px</Label>
                  <Slider value={[qr_settings.size]}
                    onValueChange={([v]) => set_qr_settings({ ...qr_settings, size: v })}
                    min={100} max={1000} step={10} />
                </div>
                <div className="space-y-2">
                  <Label>Corrección de errores</Label>
                  <Select value={qr_settings.error_level}
                    onValueChange={(v) => set_qr_settings({ ...qr_settings, error_level: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="L">Baja (7%)</SelectItem>
                      <SelectItem value="M">Media (15%)</SelectItem>
                      <SelectItem value="Q">Alta (25%)</SelectItem>
                      <SelectItem value="H">Muy Alta (30%)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Margen: {qr_settings.margin}</Label>
                  <Slider value={[qr_settings.margin]}
                    onValueChange={([v]) => set_qr_settings({ ...qr_settings, margin: v })}
                    min={0} max={10} step={1} />
                </div>
              </TabsContent>

              <TabsContent value="design" className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Color del código</Label>
                    <div className="flex gap-2">
                      <Input type="color" value={qr_settings.fg_color}
                        onChange={(e) => set_qr_settings({ ...qr_settings, fg_color: e.target.value })}
                        className="w-12 h-10 p-1 cursor-pointer" />
                      <Input value={qr_settings.fg_color} placeholder="#000000"
                        onChange={(e) => set_qr_settings({ ...qr_settings, fg_color: e.target.value })} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Color de fondo</Label>
                    <div className="flex gap-2">
                      <Input type="color" value={qr_settings.bg_color}
                        onChange={(e) => set_qr_settings({ ...qr_settings, bg_color: e.target.value })}
                        className="w-12 h-10 p-1 cursor-pointer" />
                      <Input value={qr_settings.bg_color} placeholder="#FFFFFF"
                        onChange={(e) => set_qr_settings({ ...qr_settings, bg_color: e.target.value })} />
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Switch checked={qr_settings.has_gradient}
                      onCheckedChange={(v) => set_qr_settings({ ...qr_settings, has_gradient: v })} />
                    <Label>Usar gradiente</Label>
                  </div>
                  {qr_settings.has_gradient && (
                    <div className="space-y-4 pl-4 border-l-2 border-muted">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Color inicial</Label>
                          <Input type="color" value={qr_settings.gradient_start_color}
                            onChange={(e) => set_qr_settings({ ...qr_settings, gradient_start_color: e.target.value })}
                            className="w-full h-10 p-1 cursor-pointer" />
                        </div>
                        <div className="space-y-2">
                          <Label>Color final</Label>
                          <Input type="color" value={qr_settings.gradient_end_color}
                            onChange={(e) => set_qr_settings({ ...qr_settings, gradient_end_color: e.target.value })}
                            className="w-full h-10 p-1 cursor-pointer" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Dirección</Label>
                        <Select value={qr_settings.gradient_direction}
                          onValueChange={(v) => set_qr_settings({ ...qr_settings, gradient_direction: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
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

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Switch checked={qr_settings.has_frame}
                      onCheckedChange={(v) => set_qr_settings({ ...qr_settings, has_frame: v })} />
                    <Label>Agregar marco</Label>
                  </div>
                  {qr_settings.has_frame && (
                    <div className="space-y-4 pl-4 border-l-2 border-muted">
                      <div className="space-y-2">
                        <Label>Texto del marco</Label>
                        <Input value={qr_settings.frame_text} placeholder="Escanea aquí"
                          onChange={(e) => set_qr_settings({ ...qr_settings, frame_text: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Color del marco</Label>
                        <Input type="color" value={qr_settings.frame_color}
                          onChange={(e) => set_qr_settings({ ...qr_settings, frame_color: e.target.value })}
                          className="w-full h-10 p-1 cursor-pointer" />
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="advanced" className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label>Estilo de puntos</Label>
                  <Select value={qr_settings.dot_style}
                    onValueChange={(v) => set_qr_settings({ ...qr_settings, dot_style: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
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
                  <Select value={qr_settings.corner_style}
                    onValueChange={(v) => set_qr_settings({ ...qr_settings, corner_style: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="square">Cuadradas</SelectItem>
                      <SelectItem value="rounded">Redondeadas</SelectItem>
                      <SelectItem value="extra-rounded">Muy redondeadas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Separator />
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Switch checked={qr_settings.has_logo}
                      onCheckedChange={(v) => set_qr_settings({ ...qr_settings, has_logo: v })} />
                    <Label>Agregar logo</Label>
                  </div>
                  {qr_settings.has_logo && (
                    <div className="space-y-4 pl-4 border-l-2 border-muted">
                      <div className="space-y-2">
                        <Label>URL del logo</Label>
                        <Input type="url" value={qr_settings.logo_url} placeholder="https://ejemplo.com/logo.png"
                          onChange={(e) => set_qr_settings({ ...qr_settings, logo_url: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Tamaño del logo: {qr_settings.logo_size}%</Label>
                        <Slider value={[qr_settings.logo_size]}
                          onValueChange={([v]) => set_qr_settings({ ...qr_settings, logo_size: v })}
                          min={10} max={100} step={5} />
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>

            <Button onClick={generate_qr_code} className="w-full" size="lg">
              <QrCode className="mr-2 h-5 w-5" />
              Generar Código QR
            </Button>
          </CardContent>
        </Card>

        {/* Preview panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Vista Previa
              <Badge variant="outline" className="flex items-center gap-1 capitalize">
                {get_type_icon(qr_type)}
                <span>{qr_type}</span>
              </Badge>
            </CardTitle>
            <CardDescription>Tu código QR aparecerá aquí</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6">
            {qr_code ? (
              <>
                <div className="p-5 bg-white rounded-xl shadow-sm border">
                  <Image src={qr_code} alt="Código QR generado" width={280} height={280} unoptimized
                    className="max-w-full h-auto" style={{ maxWidth: "280px" }} />
                </div>

                <div className="flex gap-2 flex-wrap justify-center">
                  <Button onClick={handle_download} variant="default">
                    <Download className="mr-2 h-4 w-4" />Descargar
                  </Button>
                  <Button onClick={handle_copy} variant="outline">
                    <Copy className="mr-2 h-4 w-4" />Copiar
                  </Button>
                  <Button onClick={open_save_dialog} variant="outline" disabled={is_mutating}>
                    <Save className="mr-2 h-4 w-4" />Guardar
                  </Button>
                </div>

                <div className="text-center text-sm text-muted-foreground space-y-1">
                  <p>{qr_settings.size}×{qr_settings.size}px · Corrección: {qr_settings.error_level}</p>
                  {qr_settings.has_gradient && <p>Gradiente {qr_settings.gradient_direction}</p>}
                  {qr_settings.has_logo && <p>Logo ({qr_settings.logo_size}%)</p>}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                <QrCode className="h-16 w-16 mb-4 opacity-30" />
                <p className="font-medium">Configura y genera tu código QR</p>
                <p className="text-xs mt-1">Personaliza el diseño en las pestañas superiores</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Saved QRs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Mis Códigos QR Guardados</h2>
            <p className="text-sm text-muted-foreground">
              {qr_codes.length} código{qr_codes.length !== 1 ? "s" : ""} guardado{qr_codes.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <SavedQrGrid
          qr_codes={qr_codes}
          is_loading={is_list_loading}
          on_load={load_qr}
          on_edit={edit_qr}
          on_delete={(id) => destroy.mutateAsync(id)}
        />
      </div>

      <SaveQrDialog
        is_open={is_save_open}
        on_open_change={set_is_save_open}
        qr_image={qr_code}
        qr_type={qr_type}
        name={save_name}
        on_name_change={set_save_name}
        on_submit={handle_save}
        is_editing={!!editing_id}
        is_submitting={is_mutating}
      />
    </div>
  )
}
