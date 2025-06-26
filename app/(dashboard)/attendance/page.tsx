"use client"

export const dynamic = "force-dynamic"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, CalendarIcon, Users, TrendingUp, UserCheck } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { attendanceSchema, type AttendanceFormData } from "@/lib/validations"

// Datos de ejemplo — reemplazar por API real cuando exista
const attendanceData = [
  {
    id: 1,
    event: "Culto Dominical",
    date: "2024-01-21",
    totalMembers: 265,
    attendees: 180,
    percentage: 68,
    type: "Culto",
  },
  {
    id: 2,
    event: "Estudio Bíblico",
    date: "2024-01-17",
    totalMembers: 265,
    attendees: 89,
    percentage: 34,
    type: "Estudio",
  },
]

const membersData = [
  { id: "1", name: "Juan Pérez" },
  { id: "2", name: "María García" },
  { id: "3", name: "Carlos López" },
  { id: "4", name: "Ana Rodríguez" },
]

export default function AttendancePage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [selectedAttendees, setSelectedAttendees] = useState<string[]>([])
  const { toast } = useToast()

  const form = useForm<AttendanceFormData>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: { event: "", date: "", attendees: [] },
  })

  const onSubmit = async (data: AttendanceFormData) => {
    await new Promise((res) => setTimeout(res, 600)) // simular API
    toast({
      title: "Asistencia registrada",
      description: `${data.attendees.length} asistentes guardados correctamente.`,
    })
    setIsDialogOpen(false)
    setSelectedAttendees([])
    form.reset()
  }

  const toggleAttendee = (id: string) => {
    setSelectedAttendees((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    form.setValue(
      "attendees",
      selectedAttendees.includes(id) ? selectedAttendees.filter((x) => x !== id) : [...selectedAttendees, id],
    )
  }

  /* ───────────────── UI ───────────────── */
  return (
    <main className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Asistencia</h1>
          <p className="text-muted-foreground">Registro y seguimiento de asistencia a cultos y eventos</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Registrar asistencia
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Registrar asistencia</DialogTitle>
              <DialogDescription>Completa la información y marca los asistentes.</DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="event"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Evento</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar evento" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="culto-dominical">Culto Dominical</SelectItem>
                            <SelectItem value="estudio-biblico">Estudio Bíblico</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fecha</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="attendees"
                  render={() => (
                    <FormItem>
                      <FormLabel>Miembros</FormLabel>
                      <div className="max-h-56 overflow-y-auto rounded-md border p-4">
                        {membersData.map((m) => (
                          <div key={m.id} className="flex items-center space-x-2 py-1.5">
                            <Checkbox
                              id={`m-${m.id}`}
                              checked={selectedAttendees.includes(m.id)}
                              onCheckedChange={() => toggleAttendee(m.id)}
                            />
                            <Label htmlFor={`m-${m.id}`} className="flex-1">
                              {m.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Guardando…" : "Registrar asistencia"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </header>

      {/* Tarjetas de métricas */}
      <section className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Asistencia promedio</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">113</div>
            <p className="text-xs text-muted-foreground">43% de miembros</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mejor asistencia</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">180</div>
            <p className="text-xs text-muted-foreground">Culto Dominical</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eventos registrados</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Miembros activos</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">198</div>
            <p className="text-xs text-muted-foreground">75% del total</p>
          </CardContent>
        </Card>
      </section>

      {/* Historial de asistencia */}
      <section className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Calendario</CardTitle>
            <CardDescription>Selecciona una fecha para ver asistencia</CardDescription>
          </CardHeader>
          <CardContent>
            <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} className="rounded-md border" />
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Historial</CardTitle>
            <CardDescription>Asistencia por evento</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Evento</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Asistentes</TableHead>
                  <TableHead>Porcentaje</TableHead>
                  <TableHead>Tipo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendanceData.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.event}</TableCell>
                    <TableCell>{r.date}</TableCell>
                    <TableCell>
                      {r.attendees}/{r.totalMembers}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div className="h-2 w-full rounded-full bg-gray-200">
                          <div className="h-2 rounded-full bg-blue-600" style={{ width: `${r.percentage}%` }} />
                        </div>
                        <span className="text-sm font-medium">{r.percentage}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{r.type}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
