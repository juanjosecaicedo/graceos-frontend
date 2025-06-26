"use client"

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

// Next.js no debe prerenderizar (evita pasar funciones a Server → Client)
export const dynamic = "force-dynamic"

const attendanceData = [
  {
    id: 1,
    event: "Culto Dominical",
    date: "2024-01-21",
    time: "10:00",
    totalMembers: 265,
    attendees: 180,
    percentage: 68,
    type: "Culto",
  },
  {
    id: 2,
    event: "Estudio Bíblico",
    date: "2024-01-17",
    time: "19:00",
    totalMembers: 265,
    attendees: 89,
    percentage: 34,
    type: "Estudio",
  },
  {
    id: 3,
    event: "Reunión de Oración",
    date: "2024-01-15",
    time: "18:00",
    totalMembers: 265,
    attendees: 65,
    percentage: 25,
    type: "Oración",
  },
  {
    id: 4,
    event: "Conferencia Familiar",
    date: "2024-01-19",
    time: "18:00",
    totalMembers: 265,
    attendees: 120,
    percentage: 45,
    type: "Conferencia",
  },
]

const membersData = [
  { id: "1", name: "Juan Pérez", present: true, event: "Culto Dominical" },
  { id: "2", name: "María García", present: true, event: "Culto Dominical" },
  { id: "3", name: "Carlos López", present: false, event: "Culto Dominical" },
  { id: "4", name: "Ana Rodríguez", present: true, event: "Culto Dominical" },
]

export default function AttendancePage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [selectedAttendees, setSelectedAttendees] = useState<string[]>([])
  const { toast } = useToast()

  const form = useForm<AttendanceFormData>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: {
      event: "",
      date: "",
      attendees: [],
    },
  })

  const onSubmit = async (data: AttendanceFormData) => {
    try {
      // Simular envío
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast({
        title: "Asistencia registrada",
        description: "La asistencia ha sido registrada exitosamente.",
      })

      form.reset()
      setSelectedAttendees([])
      setIsDialogOpen(false)
    } catch (error) {
      toast({
        title: "Error",
        description: "Hubo un problema al registrar la asistencia.",
        variant: "destructive",
      })
    }
  }

  const handleAttendeeToggle = (memberId: string) => {
    const newAttendees = selectedAttendees.includes(memberId)
      ? selectedAttendees.filter((id) => id !== memberId)
      : [...selectedAttendees, memberId]

    setSelectedAttendees(newAttendees)
    form.setValue("attendees", newAttendees)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Asistencia</h1>
          <p className="text-muted-foreground">Registro y seguimiento de asistencia a cultos y eventos</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Registrar Asistencia
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Registrar Asistencia</DialogTitle>
              <DialogDescription>Registra la asistencia para un evento específico.</DialogDescription>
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
                            <SelectItem value="reunion-oracion">Reunión de Oración</SelectItem>
                            <SelectItem value="conferencia">Conferencia</SelectItem>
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
                      <FormLabel>Marcar asistencia</FormLabel>
                      <div className="max-h-60 overflow-y-auto border rounded-md p-4">
                        {membersData.map((member) => (
                          <div key={member.id} className="flex items-center space-x-2 py-2">
                            <Checkbox
                              id={`member-${member.id}`}
                              checked={selectedAttendees.includes(member.id)}
                              onCheckedChange={() => handleAttendeeToggle(member.id)}
                            />
                            <Label htmlFor={`member-${member.id}`} className="flex-1">
                              {member.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Registrando..." : "Registrar Asistencia"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Asistencia Promedio</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">113</div>
            <p className="text-xs text-muted-foreground">43% de miembros</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mejor Asistencia</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">180</div>
            <p className="text-xs text-muted-foreground">Culto Dominical</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eventos Registrados</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Miembros Activos</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">198</div>
            <p className="text-xs text-muted-foreground">75% del total</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Calendario */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Calendario</CardTitle>
            <CardDescription>Selecciona una fecha para ver asistencia</CardDescription>
          </CardHeader>
          <CardContent>
            <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} className="rounded-md border" />
          </CardContent>
        </Card>

        {/* Historial de asistencia */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Historial de Asistencia</CardTitle>
            <CardDescription>Registro de asistencia por evento</CardDescription>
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
                {attendanceData.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.event}</TableCell>
                    <TableCell>{record.date}</TableCell>
                    <TableCell>
                      {record.attendees}/{record.totalMembers}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${record.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{record.percentage}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{record.type}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
