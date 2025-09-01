"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heart, TrendingUp, BookOpen, Users, Plus, Search, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { spiritualTrackingSchema, type SpiritualTrackingFormData } from "@/lib/validations"
import { apiClient } from "@/lib/api-client"

interface SpiritualTracking {
  id: string
  memberId: string
  memberName: string
  level: "new_believer" | "growing" | "mature" | "leader"
  baptized: boolean
  lastCounseling: string
  prayerRequests: string[]
  spiritualGifts: string[]
  ministryInvolvement: string[]
  growthAreas: string[]
  notes: string
  progress: number
}

const mockTrackings: SpiritualTracking[] = [
  {
    id: "1",
    memberId: "1",
    memberName: "Ana García",
    level: "growing",
    baptized: true,
    lastCounseling: "2024-01-15",
    prayerRequests: ["Sanidad familiar", "Dirección en el trabajo"],
    spiritualGifts: ["Enseñanza", "Hospitalidad"],
    ministryInvolvement: ["Escuela Dominical", "Grupo de Oración"],
    growthAreas: ["Estudio bíblico personal", "Evangelismo"],
    notes: "Muestra gran compromiso con el crecimiento espiritual",
    progress: 75,
  },
  {
    id: "2",
    memberId: "2",
    memberName: "Carlos Rodríguez",
    level: "new_believer",
    baptized: false,
    lastCounseling: "2024-01-10",
    prayerRequests: ["Fortaleza en la fe", "Sabiduría para decisiones"],
    spiritualGifts: ["Servicio"],
    ministryInvolvement: ["Grupo de Nuevos"],
    growthAreas: ["Fundamentos de la fe", "Oración personal"],
    notes: "Recién convertido, necesita acompañamiento cercano",
    progress: 25,
  },
  {
    id: "3",
    memberId: "3",
    memberName: "María Pérez",
    level: "leader",
    baptized: true,
    lastCounseling: "2024-01-08",
    prayerRequests: ["Sabiduría para liderar", "Unidad en el ministerio"],
    spiritualGifts: ["Liderazgo", "Pastoreo", "Enseñanza"],
    ministryInvolvement: ["Ministerio de Mujeres", "Consejería", "Liderazgo"],
    growthAreas: ["Delegación", "Balance vida-ministerio"],
    notes: "Líder madura con gran corazón pastoral",
    progress: 95,
  },
]

const levelLabels = {
  new_believer: "Nuevo Creyente",
  growing: "En Crecimiento",
  mature: "Maduro",
  leader: "Líder",
}

const levelColors = {
  new_believer: "bg-blue-100 text-blue-800",
  growing: "bg-yellow-100 text-yellow-800",
  mature: "bg-green-100 text-green-800",
  leader: "bg-purple-100 text-purple-800",
}

export default function SpiritualTrackingPage() {
  const [trackings, setTrackings] = useState<SpiritualTracking[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedLevel, setSelectedLevel] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const { toast } = useToast()

  const form = useForm<SpiritualTrackingFormData>({
    resolver: zodResolver(spiritualTrackingSchema),
    defaultValues: {
      memberName: "",
      level: undefined,
      baptized: undefined,
      lastCounseling: "",
      progress: 0,
      prayerRequests: "",
      spiritualGifts: "",
      ministryInvolvement: "",
      growthAreas: "",
      notes: "",
    },
  })

  const levels = ["all", "new_believer", "growing", "mature", "leader"]

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await apiClient.get<SpiritualTracking[]>("/spiritual-tracking")
        const data = (res.data as any)?.data ?? res.data ?? []
        if (!cancelled) setTrackings(data)
      } catch (e: any) {
        console.error("Failed to load spiritual tracking:", e)
        toast({ title: "Error", description: "No se pudo cargar el seguimiento espiritual.", variant: "destructive" })
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const filteredTrackings = trackings.filter((tracking) => {
    const matchesSearch = tracking.memberName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesLevel = selectedLevel === "all" || tracking.level === selectedLevel

    return matchesSearch && matchesLevel
  })

  const onSubmit = async (data: SpiritualTrackingFormData) => {
    try {
      // Simular envío
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const newTracking: SpiritualTracking = {
        id: Date.now().toString(),
        memberId: Date.now().toString(),
        memberName: data.memberName,
        level: data.level,
        baptized: data.baptized === "true",
        lastCounseling: data.lastCounseling || "",
        prayerRequests: data.prayerRequests
          ? data.prayerRequests
              .split(",")
              .map((r) => r.trim())
              .filter((r) => r)
          : [],
        spiritualGifts: data.spiritualGifts
          ? data.spiritualGifts
              .split(",")
              .map((g) => g.trim())
              .filter((g) => g)
          : [],
        ministryInvolvement: data.ministryInvolvement
          ? data.ministryInvolvement
              .split(",")
              .map((m) => m.trim())
              .filter((m) => m)
          : [],
        growthAreas: data.growthAreas
          ? data.growthAreas
              .split(",")
              .map((a) => a.trim())
              .filter((a) => a)
          : [],
        notes: data.notes || "",
        progress: data.progress,
      }

      setTrackings([newTracking, ...trackings])

      toast({
        title: "Seguimiento creado",
        description: "El seguimiento espiritual ha sido creado exitosamente.",
      })

      form.reset()
      setIsAddDialogOpen(false)
    } catch (error) {
      toast({
        title: "Error",
        description: "Hubo un problema al crear el seguimiento.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Seguimiento Espiritual</h1>
          <p className="text-muted-foreground">Acompaña el crecimiento espiritual de los miembros</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Seguimiento
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Nuevo Seguimiento Espiritual</DialogTitle>
              <DialogDescription>Registra el seguimiento espiritual de un miembro</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="memberName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre del Miembro</FormLabel>
                      <FormControl>
                        <Input placeholder="Nombre completo del miembro" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="level"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nivel Espiritual</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona el nivel" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="new_believer">Nuevo Creyente</SelectItem>
                          <SelectItem value="growing">En Crecimiento</SelectItem>
                          <SelectItem value="mature">Maduro</SelectItem>
                          <SelectItem value="leader">Líder</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="baptized"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bautizado</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="¿Está bautizado?" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="true">Sí</SelectItem>
                          <SelectItem value="false">No</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lastCounseling"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Última Consejería</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="progress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Progreso (%)</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" max="100" placeholder="0-100" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="prayerRequests"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Peticiones de Oración</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Separadas por comas..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="spiritualGifts"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dones Espirituales</FormLabel>
                      <FormControl>
                        <Input placeholder="Separados por comas..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="ministryInvolvement"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ministerios</FormLabel>
                      <FormControl>
                        <Input placeholder="Separados por comas..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="growthAreas"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Áreas de Crecimiento</FormLabel>
                      <FormControl>
                        <Input placeholder="Separadas por comas..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notas Pastorales</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Observaciones adicionales..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Creando..." : "Crear Seguimiento"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtros y búsqueda */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar miembros..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={selectedLevel} onValueChange={setSelectedLevel}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Nivel espiritual" />
          </SelectTrigger>
          <SelectContent>
            {levels.map((level) => (
              <SelectItem key={level} value={level}>
                {level === "all" ? "Todos los niveles" : levelLabels[level as keyof typeof levelLabels]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Seguimientos</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{trackings.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nuevos Creyentes</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{trackings.filter((t) => t.level === "new_believer").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Líderes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{trackings.filter((t) => t.level === "leader").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bautizados</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{trackings.filter((t) => t.baptized).length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de seguimientos */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredTrackings.map((tracking) => (
          <Card key={tracking.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{tracking.memberName}</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Badge className={levelColors[tracking.level]}>{levelLabels[tracking.level]}</Badge>
                    {tracking.baptized && <Badge variant="outline">Bautizado</Badge>}
                  </div>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Seguimiento de {tracking.memberName}</DialogTitle>
                    </DialogHeader>
                    <Tabs defaultValue="general" className="w-full">
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="general">General</TabsTrigger>
                        <TabsTrigger value="ministry">Ministerio</TabsTrigger>
                        <TabsTrigger value="growth">Crecimiento</TabsTrigger>
                      </TabsList>
                      <TabsContent value="general" className="space-y-4">
                        <div className="grid gap-4">
                          <div>
                            <Label>Nivel Espiritual</Label>
                            <Badge className={levelColors[tracking.level]}>{levelLabels[tracking.level]}</Badge>
                          </div>
                          <div>
                            <Label>Progreso</Label>
                            <div className="flex items-center space-x-2">
                              <Progress value={tracking.progress} className="flex-1" />
                              <span className="text-sm">{tracking.progress}%</span>
                            </div>
                          </div>
                          <div>
                            <Label>Última Consejería</Label>
                            <p className="text-sm">{tracking.lastCounseling}</p>
                          </div>
                          <div>
                            <Label>Peticiones de Oración</Label>
                            <div className="flex flex-wrap gap-1">
                              {tracking.prayerRequests.map((request, index) => (
                                <Badge key={index} variant="outline">
                                  {request}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </TabsContent>
                      <TabsContent value="ministry" className="space-y-4">
                        <div className="grid gap-4">
                          <div>
                            <Label>Dones Espirituales</Label>
                            <div className="flex flex-wrap gap-1">
                              {tracking.spiritualGifts.map((gift, index) => (
                                <Badge key={index} variant="secondary">
                                  {gift}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div>
                            <Label>Ministerios Activos</Label>
                            <div className="flex flex-wrap gap-1">
                              {tracking.ministryInvolvement.map((ministry, index) => (
                                <Badge key={index} variant="outline">
                                  {ministry}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </TabsContent>
                      <TabsContent value="growth" className="space-y-4">
                        <div className="grid gap-4">
                          <div>
                            <Label>Áreas de Crecimiento</Label>
                            <div className="flex flex-wrap gap-1">
                              {tracking.growthAreas.map((area, index) => (
                                <Badge key={index} variant="destructive">
                                  {area}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div>
                            <Label>Notas Pastorales</Label>
                            <p className="text-sm bg-muted p-3 rounded-md">{tracking.notes}</p>
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium">Progreso</Label>
                  <div className="flex items-center space-x-2">
                    <Progress value={tracking.progress} className="flex-1" />
                    <span className="text-sm">{tracking.progress}%</span>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Última Consejería</Label>
                  <p className="text-sm text-muted-foreground">{tracking.lastCounseling}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Ministerios</Label>
                  <div className="flex flex-wrap gap-1">
                    {tracking.ministryInvolvement.slice(0, 2).map((ministry, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {ministry}
                      </Badge>
                    ))}
                    {tracking.ministryInvolvement.length > 2 && (
                      <Badge variant="outline" className="text-xs">
                        +{tracking.ministryInvolvement.length - 2} más
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTrackings.length === 0 && (
        <div className="text-center py-12">
          <Heart className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-sm font-semibold">No se encontraron seguimientos</h3>
          <p className="mt-1 text-sm text-muted-foreground">Intenta ajustar los filtros de búsqueda</p>
        </div>
      )}
    </div>
  )
}
