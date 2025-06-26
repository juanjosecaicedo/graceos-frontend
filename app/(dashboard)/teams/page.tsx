"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Plus, Users, Download, Edit, Trash2, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { PermissionGuard } from "@/components/auth/permission-guard"

interface Team {
  id: number
  name: string
  description?: string
  leaderId?: number
  category: string
  maxMembers?: number
  isActive: boolean
  apkDownloadUrl?: string
  createdAt: string
  updatedAt: string
  _count?: {
    members: number
  }
}

interface User {
  id: number
  firstName: string
  lastName: string
  email: string
}

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTeam, setEditingTeam] = useState<Team | null>(null)
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    leaderId: "",
    category: "general",
    maxMembers: "",
    isActive: true,
    apkDownloadUrl: "",
  })

  useEffect(() => {
    fetchTeams()
    fetchUsers()
  }, [])

  const fetchTeams = async () => {
    try {
      const response = await fetch("/api/teams")
      if (response.ok) {
        const data = await response.json()
        setTeams(data)
      }
    } catch (error) {
      console.error("Error fetching teams:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los equipos",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/users")
      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      }
    } catch (error) {
      console.error("Error fetching users:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const url = editingTeam ? `/api/teams/${editingTeam.id}` : "/api/teams"
      const method = editingTeam ? "PUT" : "POST"

      const payload = {
        ...formData,
        leaderId: formData.leaderId ? Number.parseInt(formData.leaderId) : undefined,
        maxMembers: formData.maxMembers ? Number.parseInt(formData.maxMembers) : undefined,
        apkDownloadUrl: formData.apkDownloadUrl || undefined,
      }

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        toast({
          title: "Éxito",
          description: `Equipo ${editingTeam ? "actualizado" : "creado"} correctamente`,
        })
        setIsDialogOpen(false)
        resetForm()
        fetchTeams()
      } else {
        throw new Error("Error en la respuesta del servidor")
      }
    } catch (error) {
      console.error("Error saving team:", error)
      toast({
        title: "Error",
        description: `No se pudo ${editingTeam ? "actualizar" : "crear"} el equipo`,
        variant: "destructive",
      })
    }
  }

  const handleEdit = (team: Team) => {
    setEditingTeam(team)
    setFormData({
      name: team.name,
      description: team.description || "",
      leaderId: team.leaderId?.toString() || "",
      category: team.category,
      maxMembers: team.maxMembers?.toString() || "",
      isActive: team.isActive,
      apkDownloadUrl: team.apkDownloadUrl || "",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este equipo?")) return

    try {
      const response = await fetch(`/api/teams/${id}`, { method: "DELETE" })
      if (response.ok) {
        toast({
          title: "Éxito",
          description: "Equipo eliminado correctamente",
        })
        fetchTeams()
      }
    } catch (error) {
      console.error("Error deleting team:", error)
      toast({
        title: "Error",
        description: "No se pudo eliminar el equipo",
        variant: "destructive",
      })
    }
  }

  const handleDownloadApk = (url: string, teamName: string) => {
    if (!url) {
      toast({
        title: "Error",
        description: "No hay APK disponible para este equipo",
        variant: "destructive",
      })
      return
    }

    window.open(url, "_blank")
    toast({
      title: "Descarga iniciada",
      description: `Descargando APK de ${teamName}`,
    })
  }

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      leaderId: "",
      category: "general",
      maxMembers: "",
      isActive: true,
      apkDownloadUrl: "",
    })
    setEditingTeam(null)
  }

  const filteredTeams = teams.filter(
    (team) =>
      team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.category.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const categories = [
    { value: "general", label: "General" },
    { value: "worship", label: "Alabanza" },
    { value: "sound", label: "Sonido" },
    { value: "media", label: "Multimedia" },
    { value: "children", label: "Niños" },
    { value: "youth", label: "Jóvenes" },
    { value: "security", label: "Seguridad" },
    { value: "hospitality", label: "Hospitalidad" },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Cargando equipos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Equipos y Ministerios</h1>
          <p className="text-muted-foreground">Gestiona los equipos de trabajo y ministerios de la iglesia</p>
        </div>
        <PermissionGuard permissions={["teams.create"]}>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Equipo
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>{editingTeam ? "Editar Equipo" : "Crear Nuevo Equipo"}</DialogTitle>
                <DialogDescription>
                  {editingTeam
                    ? "Modifica la información del equipo"
                    : "Completa la información para crear un nuevo equipo"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre del Equipo *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ej: Equipo de Alabanza"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Categoría</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar categoría" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descripción</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe las responsabilidades y objetivos del equipo"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="leaderId">Líder del Equipo</Label>
                    <Select
                      value={formData.leaderId}
                      onValueChange={(value) => setFormData({ ...formData, leaderId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar líder" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Sin líder asignado</SelectItem>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={user.id.toString()}>
                            {user.firstName} {user.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxMembers">Máximo de Miembros</Label>
                    <Input
                      id="maxMembers"
                      type="number"
                      value={formData.maxMembers}
                      onChange={(e) => setFormData({ ...formData, maxMembers: e.target.value })}
                      placeholder="Ej: 10"
                      min="1"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="apkDownloadUrl">URL de Descarga APK</Label>
                  <Input
                    id="apkDownloadUrl"
                    type="url"
                    value={formData.apkDownloadUrl}
                    onChange={(e) => setFormData({ ...formData, apkDownloadUrl: e.target.value })}
                    placeholder="https://ejemplo.com/app.apk"
                  />
                  <p className="text-xs text-muted-foreground">
                    URL para descargar la aplicación móvil específica del equipo (opcional)
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  />
                  <Label htmlFor="isActive">Equipo activo</Label>
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit">{editingTeam ? "Actualizar" : "Crear"} Equipo</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </PermissionGuard>
      </div>

      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar equipos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredTeams.map((team) => (
          <Card key={team.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{team.name}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {categories.find((c) => c.value === team.category)?.label || team.category}
                    </Badge>
                    {!team.isActive && <Badge variant="destructive">Inactivo</Badge>}
                    {team.apkDownloadUrl && (
                      <Badge variant="outline" className="text-xs">
                        APK Disponible
                      </Badge>
                    )}
                  </div>
                </div>
                <PermissionGuard permissions={["teams.update", "teams.delete"]}>
                  <div className="flex gap-1">
                    {team.apkDownloadUrl && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownloadApk(team.apkDownloadUrl!, team.name)}
                        title="Descargar APK"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(team)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(team.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </PermissionGuard>
              </div>
            </CardHeader>
            <CardContent>
              {team.description && <CardDescription className="mb-3">{team.description}</CardDescription>}
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>
                    {team._count?.members || 0}
                    {team.maxMembers && ` / ${team.maxMembers}`} miembros
                  </span>
                </div>
                {team.apkDownloadUrl && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadApk(team.apkDownloadUrl!, team.name)}
                  >
                    <Download className="mr-1 h-3 w-3" />
                    APK
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTeams.length === 0 && (
        <div className="text-center py-12">
          <Users className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">No hay equipos</h3>
          <p className="text-muted-foreground">
            {searchTerm ? "No se encontraron equipos con ese criterio" : "Comienza creando tu primer equipo"}
          </p>
        </div>
      )}
    </div>
  )
}
