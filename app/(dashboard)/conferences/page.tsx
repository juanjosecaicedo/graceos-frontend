"use client"
export const dynamic = "force-dynamic"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Plus, Search, Calendar, Video, Users, Play, Edit, Trash2, ExternalLink } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const conferencesData = [
  {
    id: 1,
    title: "Culto Dominical - Enero 21",
    description: "Servicio dominical con predicación sobre 'La Fe que Mueve Montañas'",
    date: "2024-01-21",
    time: "10:00",
    platform: "YouTube",
    streamUrl: "https://youtube.com/live/abc123",
    status: "Programado",
    viewers: 0,
    duration: "90 min",
    speaker: "Pastor Juan",
  },
  {
    id: 2,
    title: "Conferencia Familiar",
    description: "Conferencia especial sobre fortalecimiento de vínculos familiares",
    date: "2024-01-19",
    time: "18:00",
    platform: "Facebook",
    streamUrl: "https://facebook.com/live/xyz789",
    status: "Completado",
    viewers: 245,
    duration: "120 min",
    speaker: "Pastor Invitado María",
  },
  {
    id: 3,
    title: "Estudio Bíblico Miércoles",
    description: "Estudio del libro de Romanos - Capítulo 8",
    date: "2024-01-17",
    time: "19:00",
    platform: "Zoom",
    streamUrl: "https://zoom.us/j/123456789",
    status: "Completado",
    viewers: 89,
    duration: "60 min",
    speaker: "Líder Carlos",
  },
  {
    id: 4,
    title: "Retiro Juvenil Online",
    description: "Sesión especial para jóvenes con dinámicas interactivas",
    date: "2024-01-15",
    time: "15:00",
    platform: "YouTube",
    streamUrl: "https://youtube.com/live/def456",
    status: "Cancelado",
    viewers: 0,
    duration: "180 min",
    speaker: "Equipo Juvenil",
  },
]

export default function ConferencesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedConference, setSelectedConference] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    toast({
      title: selectedConference ? "Conferencia actualizada" : "Conferencia programada",
      description: selectedConference
        ? "La conferencia ha sido actualizada exitosamente."
        : "La nueva conferencia ha sido programada exitosamente.",
    })
    setIsDialogOpen(false)
    setSelectedConference(null)
  }

  const handleEdit = (conference: any) => {
    setSelectedConference(conference)
    setIsDialogOpen(true)
  }

  const handleDelete = (conferenceId: number) => {
    toast({
      title: "Conferencia eliminada",
      description: "La conferencia ha sido eliminada exitosamente.",
      variant: "destructive",
    })
  }

  const filteredConferences = conferencesData.filter((conference) => {
    const matchesSearch =
      conference.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      conference.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === "all" || conference.status.toLowerCase() === filterStatus
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Conferencias en Vivo</h1>
          <p className="text-muted-foreground">Gestión de transmisiones en vivo y conferencias virtuales</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedConference(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Conferencia
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{selectedConference ? "Editar Conferencia" : "Programar Nueva Conferencia"}</DialogTitle>
              <DialogDescription>
                {selectedConference
                  ? "Actualiza los detalles de la conferencia."
                  : "Programa una nueva conferencia en vivo."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título</Label>
                  <Input
                    id="title"
                    placeholder="Título de la conferencia"
                    defaultValue={selectedConference?.title || ""}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Descripción</Label>
                  <Textarea
                    id="description"
                    placeholder="Descripción de la conferencia..."
                    defaultValue={selectedConference?.description || ""}
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">Fecha</Label>
                    <Input id="date" type="date" defaultValue={selectedConference?.date || ""} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="time">Hora</Label>
                    <Input id="time" type="time" defaultValue={selectedConference?.time || ""} required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="platform">Plataforma</Label>
                    <Select defaultValue={selectedConference?.platform?.toLowerCase() || ""}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar plataforma" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="youtube">YouTube</SelectItem>
                        <SelectItem value="facebook">Facebook Live</SelectItem>
                        <SelectItem value="zoom">Zoom</SelectItem>
                        <SelectItem value="instagram">Instagram Live</SelectItem>
                        <SelectItem value="twitch">Twitch</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duración estimada</Label>
                    <Input id="duration" placeholder="ej: 90 min" defaultValue={selectedConference?.duration || ""} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="streamUrl">URL de transmisión</Label>
                  <Input
                    id="streamUrl"
                    placeholder="https://..."
                    defaultValue={selectedConference?.streamUrl || ""}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="speaker">Predicador/Orador</Label>
                  <Input
                    id="speaker"
                    placeholder="Nombre del orador"
                    defaultValue={selectedConference?.speaker || ""}
                    required
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="active" defaultChecked={selectedConference?.status === "Programado"} />
                  <Label htmlFor="active">Activar transmisión</Label>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">{selectedConference ? "Actualizar Conferencia" : "Programar Conferencia"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Conferencias</CardTitle>
            <Video className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">Este año</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Programadas</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Próximas</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Espectadores Totales</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,456</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promedio Audiencia</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">102</div>
            <p className="text-xs text-muted-foreground">Por conferencia</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar conferencias..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filtrar por estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            <SelectItem value="programado">Programadas</SelectItem>
            <SelectItem value="en-vivo">En Vivo</SelectItem>
            <SelectItem value="completado">Completadas</SelectItem>
            <SelectItem value="cancelado">Canceladas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lista de conferencias */}
      <div className="space-y-4">
        {filteredConferences.map((conference) => (
          <Card key={conference.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <CardTitle className="text-lg">{conference.title}</CardTitle>
                    <Badge
                      variant={
                        conference.status === "Programado"
                          ? "default"
                          : conference.status === "Completado"
                            ? "secondary"
                            : conference.status === "En Vivo"
                              ? "destructive"
                              : "outline"
                      }
                    >
                      {conference.status}
                    </Badge>
                    <Badge variant="outline">{conference.platform}</Badge>
                  </div>
                  <CardDescription className="mb-3">{conference.description}</CardDescription>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center">
                      <Calendar className="mr-1 h-3 w-3" />
                      {conference.date} - {conference.time}
                    </div>
                    <div className="flex items-center">
                      <Users className="mr-1 h-3 w-3" />
                      {conference.viewers} espectadores
                    </div>
                    <div className="flex items-center">
                      <Video className="mr-1 h-3 w-3" />
                      {conference.duration}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Orador: {conference.speaker}</span>
                    <Button variant="outline" size="sm" asChild>
                      <a href={conference.streamUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="mr-1 h-3 w-3" />
                        Ver transmisión
                      </a>
                    </Button>
                  </div>
                </div>
                <div className="flex space-x-2">
                  {conference.status === "Programado" && (
                    <Button variant="default" size="sm">
                      <Play className="mr-1 h-3 w-3" />
                      Iniciar
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(conference)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(conference.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  )
}
