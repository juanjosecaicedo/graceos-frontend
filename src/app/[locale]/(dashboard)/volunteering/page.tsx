"use client"

import { useCallback, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { HandHeart, Users, Calendar, Clock, Plus, Search, UserPlus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  volunteerSchema,
  volunteerOpportunitySchema,
  type VolunteerFormData,
  type VolunteerOpportunityFormData,
} from "@/lib/validations"

interface Volunteer {
  id: string
  name: string
  email: string
  phone: string
  skills: string[]
  availability: string[]
  ministries: string[]
  joinDate: string
  status: "active" | "inactive" | "pending"
  hoursServed: number
}

interface Opportunity {
  id: string
  title: string
  description: string
  ministry: string
  requiredSkills: string[]
  timeCommitment: string
  startDate: string
  endDate: string
  volunteersNeeded: number
  volunteersAssigned: number
  status: "open" | "filled" | "closed"
}

const mockVolunteers: Volunteer[] = [
  {
    id: "1",
    name: "Ana García",
    email: "ana@email.com",
    phone: "123-456-7890",
    skills: ["Enseñanza", "Música", "Organización"],
    availability: ["Domingos", "Miércoles"],
    ministries: ["Escuela Dominical", "Alabanza"],
    joinDate: "2024-01-15",
    status: "active",
    hoursServed: 45,
  },
  {
    id: "2",
    name: "Carlos Rodríguez",
    email: "carlos@email.com",
    phone: "123-456-7891",
    skills: ["Tecnología", "Sonido", "Video"],
    availability: ["Domingos", "Sábados"],
    ministries: ["Medios", "Eventos"],
    joinDate: "2024-01-10",
    status: "active",
    hoursServed: 32,
  },
  {
    id: "3",
    name: "María Pérez",
    email: "maria@email.com",
    phone: "123-456-7892",
    skills: ["Cocina", "Hospitalidad", "Limpieza"],
    availability: ["Sábados", "Domingos"],
    ministries: ["Hospitalidad"],
    joinDate: "2024-01-08",
    status: "active",
    hoursServed: 28,
  },
]

const mockOpportunities: Opportunity[] = [
  {
    id: "1",
    title: "Maestro de Escuela Dominical",
    description: "Enseñar a niños de 6-8 años los domingos por la mañana",
    ministry: "Escuela Dominical",
    requiredSkills: ["Enseñanza", "Paciencia", "Creatividad"],
    timeCommitment: "2 horas/semana",
    startDate: "2024-02-01",
    endDate: "2024-12-31",
    volunteersNeeded: 2,
    volunteersAssigned: 1,
    status: "open",
  },
  {
    id: "2",
    title: "Operador de Sonido",
    description: "Manejar el equipo de sonido durante los servicios",
    ministry: "Medios",
    requiredSkills: ["Tecnología", "Sonido"],
    timeCommitment: "3 horas/semana",
    startDate: "2024-01-25",
    endDate: "2024-06-30",
    volunteersNeeded: 1,
    volunteersAssigned: 1,
    status: "filled",
  },
  {
    id: "3",
    title: "Coordinador de Eventos",
    description: "Ayudar en la organización y coordinación de eventos especiales",
    ministry: "Eventos",
    requiredSkills: ["Organización", "Comunicación", "Liderazgo"],
    timeCommitment: "5 horas/mes",
    startDate: "2024-02-15",
    endDate: "2024-12-31",
    volunteersNeeded: 3,
    volunteersAssigned: 0,
    status: "open",
  },
]

const statusColors = {
  active: "bg-green-100 text-green-800",
  inactive: "bg-gray-100 text-gray-800",
  pending: "bg-yellow-100 text-yellow-800",
}

const opportunityStatusColors = {
  open: "bg-blue-100 text-blue-800",
  filled: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
}

export default function VolunteeringPage() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>(mockVolunteers)
  const [opportunities, setOpportunities] = useState<Opportunity[]>(mockOpportunities)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [isAddVolunteerDialogOpen, setIsAddVolunteerDialogOpen] = useState(false)
  const [isAddOpportunityDialogOpen, setIsAddOpportunityDialogOpen] = useState(false)
  const { toast } = useToast()

  const statuses = ["all", "active", "inactive", "pending"]

  const volunteerForm = useForm<VolunteerFormData>({
    resolver: zodResolver(volunteerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      skills: "",
      availability: "",
      ministries: "",
    },
  })

  const opportunityForm = useForm<VolunteerOpportunityFormData>({
    resolver: zodResolver(volunteerOpportunitySchema),
    defaultValues: {
      title: "",
      description: "",
      ministry: "",
      requiredSkills: "",
      timeCommitment: "",
      startDate: "",
      endDate: "",
      volunteersNeeded: 1,
    },
  })

  const onSubmitVolunteer = useCallback(async (data: VolunteerFormData) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const newVolunteer: Volunteer = {
        id: Date.now().toString(),
        name: data.name,
        email: data.email,
        phone: data.phone || "",
        skills: data.skills
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s),
        availability: data.availability
          .split(",")
          .map((a) => a.trim())
          .filter((a) => a),
        ministries: data.ministries
          .split(",")
          .map((m) => m.trim())
          .filter((m) => m),
        joinDate: new Date().toISOString().split("T")[0],
        status: "pending",
        hoursServed: 0,
      }

      setVolunteers([newVolunteer, ...volunteers])
      setIsAddVolunteerDialogOpen(false)
      volunteerForm.reset()

      toast({
        title: "Voluntario registrado exitosamente",
        description: "El voluntario ha sido agregado al sistema con estado pendiente.",
      })
    } catch {
      toast({
        title: "Error al registrar voluntario",
        description: "Hubo un problema al registrar el voluntario. Inténtalo de nuevo.",
        variant: "destructive",
      })
    }
  }, [volunteers, volunteerForm, toast])

  const onSubmitOpportunity = useCallback(async (data: VolunteerOpportunityFormData) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const newOpportunity: Opportunity = {
        id: Date.now().toString(),
        title: data.title,
        description: data.description,
        ministry: data.ministry,
        requiredSkills: (data.requiredSkills ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s),
        timeCommitment: data.timeCommitment,
        startDate: data.startDate,
        endDate: data.endDate,
        volunteersNeeded: data.volunteersNeeded,
        volunteersAssigned: 0,
        status: "open",
      }

      setOpportunities([newOpportunity, ...opportunities])
      setIsAddOpportunityDialogOpen(false)
      opportunityForm.reset()

      toast({
        title: "Oportunidad creada exitosamente",
        description: "La nueva oportunidad de voluntariado ha sido publicada.",
      })
    } catch {
      toast({
        title: "Error al crear oportunidad",
        description: "Hubo un problema al crear la oportunidad. Inténtalo de nuevo.",
        variant: "destructive",
      })
    }
  }, [opportunities, opportunityForm, toast])

  const filteredVolunteers = volunteers.filter((volunteer) => {
    const matchesSearch =
      volunteer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      volunteer.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === "all" || volunteer.status === selectedStatus

    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Voluntariado</h1>
          <p className="text-muted-foreground">Coordina voluntarios y oportunidades de servicio</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={isAddVolunteerDialogOpen} onOpenChange={setIsAddVolunteerDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <UserPlus className="mr-2 h-4 w-4" />
                Nuevo Voluntario
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Registrar Nuevo Voluntario</DialogTitle>
                <DialogDescription>Agrega un nuevo voluntario al sistema</DialogDescription>
              </DialogHeader>
              <Form {...volunteerForm}>
                <form onSubmit={volunteerForm.handleSubmit(onSubmitVolunteer)} className="space-y-4">
                  <FormField
                    control={volunteerForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre Completo</FormLabel>
                        <FormControl>
                          <Input placeholder="Nombre y apellidos" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={volunteerForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="correo@ejemplo.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={volunteerForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Teléfono (Opcional)</FormLabel>
                        <FormControl>
                          <Input placeholder="123-456-7890" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={volunteerForm.control}
                    name="skills"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Habilidades</FormLabel>
                        <FormControl>
                          <Input placeholder="ej: Enseñanza, Música, Organización" {...field} />
                        </FormControl>
                        <div className="text-sm text-muted-foreground">Separa las habilidades con comas</div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={volunteerForm.control}
                    name="availability"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Disponibilidad</FormLabel>
                        <FormControl>
                          <Input placeholder="ej: Domingos, Miércoles" {...field} />
                        </FormControl>
                        <div className="text-sm text-muted-foreground">Separa los días con comas</div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={volunteerForm.control}
                    name="ministries"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ministerios de Interés</FormLabel>
                        <FormControl>
                          <Input placeholder="ej: Escuela Dominical, Alabanza" {...field} />
                        </FormControl>
                        <div className="text-sm text-muted-foreground">Separa los ministerios con comas</div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <DialogFooter>
                    <Button type="submit" disabled={volunteerForm.formState.isSubmitting}>
                      {volunteerForm.formState.isSubmitting ? (
                        <>Registrando...</>
                      ) : (
                        <>
                          <UserPlus className="mr-2 h-4 w-4" />
                          Registrar Voluntario
                        </>
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddOpportunityDialogOpen} onOpenChange={setIsAddOpportunityDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nueva Oportunidad
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Crear Nueva Oportunidad</DialogTitle>
                <DialogDescription>Agrega una nueva oportunidad de voluntariado</DialogDescription>
              </DialogHeader>
              <Form {...opportunityForm}>
                <form onSubmit={opportunityForm.handleSubmit(onSubmitOpportunity)} className="space-y-4">
                  <FormField
                    control={opportunityForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Título</FormLabel>
                        <FormControl>
                          <Input placeholder="Nombre de la oportunidad" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={opportunityForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descripción</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Describe las responsabilidades y actividades..." rows={3} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={opportunityForm.control}
                    name="ministry"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ministerio</FormLabel>
                        <FormControl>
                          <Input placeholder="ej: Escuela Dominical, Medios, Eventos" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={opportunityForm.control}
                    name="requiredSkills"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Habilidades Requeridas (Opcional)</FormLabel>
                        <FormControl>
                          <Input placeholder="ej: Enseñanza, Paciencia, Creatividad" {...field} />
                        </FormControl>
                        <div className="text-sm text-muted-foreground">Separa las habilidades con comas</div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={opportunityForm.control}
                    name="timeCommitment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Compromiso de Tiempo</FormLabel>
                        <FormControl>
                          <Input placeholder="ej: 2 horas/semana, 1 vez al mes" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={opportunityForm.control}
                      name="startDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Fecha Inicio</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={opportunityForm.control}
                      name="endDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Fecha Fin</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={opportunityForm.control}
                    name="volunteersNeeded"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Voluntarios Necesarios</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            placeholder="1"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <DialogFooter>
                    <Button type="submit" disabled={opportunityForm.formState.isSubmitting}>
                      {opportunityForm.formState.isSubmitting ? (
                        <>Creando...</>
                      ) : (
                        <>
                          <Plus className="mr-2 h-4 w-4" />
                          Crear Oportunidad
                        </>
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="volunteers" className="w-full">
        <TabsList>
          <TabsTrigger value="volunteers">Voluntarios</TabsTrigger>
          <TabsTrigger value="opportunities">Oportunidades</TabsTrigger>
        </TabsList>

        <TabsContent value="volunteers" className="space-y-6">
          {/* Filtros y búsqueda para voluntarios */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar voluntarios..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                {statuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status === "all"
                      ? "Todos los estados"
                      : status === "active"
                        ? "Activos"
                        : status === "inactive"
                          ? "Inactivos"
                          : "Pendientes"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Estadísticas de voluntarios */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Voluntarios</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{volunteers.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Activos</CardTitle>
                <HandHeart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{volunteers.filter((v) => v.status === "active").length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Horas Totales</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{volunteers.reduce((sum, v) => sum + v.hoursServed, 0)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{volunteers.filter((v) => v.status === "pending").length}</div>
              </CardContent>
            </Card>
          </div>

          {/* Lista de voluntarios */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredVolunteers.map((volunteer) => (
              <Card key={volunteer.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{volunteer.name}</CardTitle>
                      <CardDescription>{volunteer.email}</CardDescription>
                    </div>
                    <Badge className={statusColors[volunteer.status]}>
                      {volunteer.status === "active"
                        ? "Activo"
                        : volunteer.status === "inactive"
                          ? "Inactivo"
                          : "Pendiente"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium">Horas Servidas</Label>
                      <p className="text-2xl font-bold">{volunteer.hoursServed}h</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Habilidades</Label>
                      <div className="flex flex-wrap gap-1">
                        {volunteer.skills.slice(0, 3).map((skill, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {volunteer.skills.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{volunteer.skills.length - 3} más
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Ministerios</Label>
                      <div className="flex flex-wrap gap-1">
                        {volunteer.ministries.map((ministry, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {ministry}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Disponibilidad</Label>
                      <p className="text-sm text-muted-foreground">{volunteer.availability.join(", ")}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="opportunities" className="space-y-6">
          {/* Estadísticas de oportunidades */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Oportunidades</CardTitle>
                <HandHeart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{opportunities.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Abiertas</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{opportunities.filter((o) => o.status === "open").length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Posiciones Necesarias</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {opportunities.reduce((sum, o) => sum + o.volunteersNeeded, 0)}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Posiciones Cubiertas</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {opportunities.reduce((sum, o) => sum + o.volunteersAssigned, 0)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Lista de oportunidades */}
          <div className="space-y-4">
            {opportunities.map((opportunity) => (
              <Card key={opportunity.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <CardTitle className="text-lg">{opportunity.title}</CardTitle>
                        <Badge variant="outline">{opportunity.ministry}</Badge>
                        <Badge className={opportunityStatusColors[opportunity.status]}>
                          {opportunity.status === "open"
                            ? "Abierta"
                            : opportunity.status === "filled"
                              ? "Cubierta"
                              : "Cerrada"}
                        </Badge>
                      </div>
                      <CardDescription>{opportunity.description}</CardDescription>
                    </div>
                    <Button variant="outline" size="sm">
                      Ver Detalles
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <div>
                        <Label className="text-sm font-medium">Compromiso de Tiempo</Label>
                        <p className="text-sm">{opportunity.timeCommitment}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Período</Label>
                        <p className="text-sm">
                          {opportunity.startDate} - {opportunity.endDate}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <Label className="text-sm font-medium">Voluntarios</Label>
                        <p className="text-sm">
                          {opportunity.volunteersAssigned} de {opportunity.volunteersNeeded} asignados
                        </p>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{
                              width: `${(opportunity.volunteersAssigned / opportunity.volunteersNeeded) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Habilidades Requeridas</Label>
                        <div className="flex flex-wrap gap-1">
                          {opportunity.requiredSkills.map((skill, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {filteredVolunteers.length === 0 && (
        <div className="text-center py-12">
          <HandHeart className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-sm font-semibold">No se encontraron voluntarios</h3>
          <p className="mt-1 text-sm text-muted-foreground">Intenta ajustar los filtros de búsqueda</p>
        </div>
      )}
    </div>
  )
}
