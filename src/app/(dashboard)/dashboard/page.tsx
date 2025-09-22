"use client"

import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {Badge} from "@/components/ui/badge"
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar"
import {
  Users,
  Calendar,
  DollarSign,
  TrendingUp,
  Bell,
  Plus,
  UserPlus,
  CalendarPlus,
  FileText,
  Heart,
  TrashIcon,
  PencilRulerIcon,
} from "lucide-react"
import {useAuth} from "@/context/auth-context"
import {LogoutButton} from "@/components/auth/logout-button"
import Link from "next/link"

// Importar componentes de gráficos
import {IncomeExpensesChart} from "@/components/charts/income-expenses-chart"
import {AttendanceChart} from "@/components/charts/attendance-chart"
import {DonationsPieChart} from "@/components/charts/donations-pie-chart"
import {MembersGrowthChart} from "@/components/charts/members-growth-chart"
import {EventsChart} from "@/components/charts/events-chart"
import {useEffect, useState} from "react";
import {Data} from "@/types/statistics"
import {formatPrice} from "@/lib/utils";
import LoadingSpinner from "@/components/loading-spinner";
import type * as React from "react";
import {apiClient} from "@/lib/api-client";
import {AuditLog} from "@/app/(dashboard)/audit-logs/page";
import {getTimeAgo} from "@/lib/time-utils";

export default function DashboardPage() {
  const {user, hasPermission} = useAuth()
  const [loading, setLoading] = useState(false)

  if (!user) {
    return <div>Cargando...</div>
  }

  const recentActivity = [
    {
      id: 1,
      action: "Nuevo miembro registrado",
      user: "María González",
      time: "Hace 2 horas",
      type: "member",
      icon: UserPlus,
      color: "text-green-600",
    },
    {
      id: 2,
      action: "Evento creado",
      user: "Pastor Juan",
      time: "Hace 4 horas",
      type: "event",
      icon: CalendarPlus,
      color: "text-blue-600",
    },
    {
      id: 3,
      action: "Ofrenda registrada",
      user: "Tesorero Carlos",
      time: "Hace 6 horas",
      type: "finance",
      icon: DollarSign,
      color: "text-yellow-600",
    },
    {
      id: 4,
      action: "Publicación creada",
      user: "Líder Ana",
      time: "Hace 1 día",
      type: "post",
      icon: FileText,
      color: "text-purple-600",
    },
    {
      id: 5,
      action: "Sesión de consejería",
      user: "Pastor Miguel",
      time: "Hace 1 día",
      type: "counseling",
      icon: Heart,
      color: "text-red-600",
    },
  ]

  const quickActions = [
    {
      title: "Agregar Miembro",
      description: "Registrar nuevo miembro",
      icon: UserPlus,
      href: "/members",
      permission: "view_members",
      color: "text-blue-600",
    },
    {
      title: "Crear Evento",
      description: "Programar nuevo evento",
      icon: CalendarPlus,
      href: "/events",
      permission: "create_events",
      color: "text-green-600",
    },
    {
      title: "Nueva Noticia",
      description: "Crear contenido",
      icon: FileText,
      href: "/news",
      permission: "view_posts",
      color: "text-purple-600",
    },
  ]

  const [statistics, setStatistics] = useState<Data | null>(null)
  const [activities, setActivities] = useState<AuditLog[]>([])

  const fetchStatistics = async () => {
    try {
      setLoading(true)
      const data = await apiClient.dashboard.getStatistics()
      setStatistics(data.data)
    } catch (e) {

    } finally {
      setLoading(false)
    }
  }

  const fetchActivities = async () => {
    try {
      setLoading(true)
      const data = await apiClient.dashboard.getRecentActivities()
      setActivities(data.data)
      console.log(data)
    } catch (e) {

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStatistics()
    fetchActivities()
  }, [])


  const stats = [
    {
      title: "Total Miembros",
      value: statistics?.members.totalMembers || 0,
      change: statistics?.members.growthPercentage,
      changeType: ((statistics?.members.totalMembersCurrentMonth ?? 0) > (statistics?.members.totalMembersPreviousMonth ?? 0))
        ? "positive"
        : "negative",
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Eventos Este Mes",
      value: statistics?.events.eventsOfMonth || 0,
      change: statistics?.events.growthPercentage,
      changeType: ((statistics?.events.totalEventsCurrentMonth ?? 0) > (statistics?.events.totalEventsPreviousMonth ?? 0))
        ? "positive"
        : "negative",
      icon: Calendar,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Ingresos del Mes",
      value: formatPrice(statistics?.incomes.totalIncomesCurrentMonth || 0),
      change: statistics?.incomes.growthPercentage,
      changeType: ((statistics?.incomes.totalIncomesCurrentMonth ?? 0) > (statistics?.incomes.totalIncomesPreviousMonth ?? 0))
        ? "positive"
        : "negative",
      icon: DollarSign,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    },
    {
      title: "Asistencia Promedio",
      value: statistics?.eventAttendance.overallAverageAttendance || 0,
      change: statistics?.eventAttendance.growthPercentage || 0,
      changeType: ((statistics?.eventAttendance.currentMonthAverageAttendance ?? 0) > (statistics?.eventAttendance.previousMonthAverageAttendance ?? 0))
        ? "positive"
        : "negative",
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ]

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Bienvenido de vuelta, {user.firstName} {user.lastName}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <LogoutButton variant="button"/>
        </div>
      </div>

      {/* User Info Card */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader className="pb-3">
          <div className="flex items-center space-x-4">
            <Avatar className="h-12 w-12">
              {user.avatar ? (
                <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.firstName}/>
              ) : (
                <AvatarFallback className="text-lg" style={{backgroundColor: user.color}}>
                  {user.firstName[0]}
                  {user.lastName[0]}
                </AvatarFallback>
              )}
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-semibold">
                  {user.firstName} {user.lastName}
                </h3>
                <Badge
                  variant="secondary"
                  className="text-xs"
                  style={{backgroundColor: user.role?.color + "20", color: user.role?.color}}
                >
                  {user.role?.name}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <div className="text-right">
              <Badge variant={user.status === "activo" ? "default" : "secondary"} className="mb-1">
                {user.status === "activo" ? "Activo" : user.status === "pendiente" ? "Pendiente" : "Inactivo"}
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2 rounded-full ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`}/>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground flex items-center">
                <TrendingUp className="h-3 w-3 mr-1 text-green-600"/>
                <span className="text-green-600">{stat.change}</span> desde el mes pasado
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Ingresos vs Gastos */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600"/>
              Ingresos vs Gastos
            </CardTitle>
            <CardDescription>Comparación mensual de finanzas</CardDescription>
          </CardHeader>
          <CardContent>
            {loading && <LoadingSpinner title="Cargando Estadísticas..."/>}
            {statistics && (
              <IncomeExpensesChart incomeVsExpenses={statistics.financial.incomeVsExpenses}/>
            )}
          </CardContent>
        </Card>
        {/* Asistencia Semanal */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600"/>
              Asistencia Semanal
            </CardTitle>
            <CardDescription>Promedio de asistencia por servicio</CardDescription>
          </CardHeader>
          <CardContent>
            {loading && <LoadingSpinner title="Cargando Estadísticas..."/>}
            {statistics && (
              <AttendanceChart weeklyAttendanceStats={statistics.eventAttendance.weeklyAttendanceStats}/>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Segunda fila de gráficos */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Tipos de Donaciones */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-600"/>
              Tipos de Donaciones
            </CardTitle>
            <CardDescription>Distribución de ingresos</CardDescription>
          </CardHeader>
          <CardContent>
            {loading && <LoadingSpinner title="Cargando Estadísticas..."/>}
            {statistics && (
              <DonationsPieChart donationTypes={statistics?.financial.donationTypes}/>
            )}
          </CardContent>
        </Card>

        {/* Crecimiento de Miembros */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-600"/>
              Crecimiento de Miembros
            </CardTitle>
            <CardDescription>Últimos 6 meses</CardDescription>
          </CardHeader>
          <CardContent>
            {loading && <LoadingSpinner title="Cargando Estadísticas..."/>}
            {statistics && (
              <MembersGrowthChart memberGrowthChartData={statistics?.members.memberGrowthChartData}/>
            )}
          </CardContent>
        </Card>

        {/* Eventos por Mes */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-orange-600"/>
              Eventos por Mes
            </CardTitle>
            <CardDescription>Actividades programadas</CardDescription>
          </CardHeader>
          <CardContent>
            {loading && <LoadingSpinner title="Cargando Estadísticas..."/>}
            {statistics?.events.eventsByMonthChart && (
              <EventsChart eventsByMonthChart={statistics.events.eventsByMonthChart}/>
            )}
          </CardContent>
        </Card>
      </div>


      <div className="grid gap-6 md:grid-cols-2">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5"/>
              Acciones Rápidas
            </CardTitle>
            <CardDescription>Tareas comunes que puedes realizar</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {quickActions.map((action) => {
                const canPerform = hasPermission(action.permission)
                return (
                  <div
                    key={action.title}
                    className={`flex items-center space-x-4 rounded-lg border p-3 transition-colors ${
                      canPerform ? "hover:bg-accent cursor-pointer" : "opacity-50"
                    }`}
                  >
                    <div className="p-2 rounded-full bg-muted">
                      <action.icon className={`h-5 w-5 ${action.color}`}/>
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">{action.title}</p>
                      <p className="text-xs text-muted-foreground">{action.description}</p>
                    </div>
                    {canPerform && (
                      <Button asChild size="sm" variant="outline">
                        <Link href={action.href}>
                          <Plus className="h-4 w-4"/>
                        </Link>
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5"/>
              Acciones en el sistema
            </CardTitle>
            <CardDescription>Últimas acciones en el sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities.map((activity) => {
                let time = getTimeAgo(new Date(activity.createdAt), {
                  locale: "es",
                  showSeconds: true
                })
                let icon = <FileText className="h-4 w-4 text-gray-600"/> // Ícono por defecto

                if (activity.action === "CREATE") {
                  icon = <UserPlus className="h-4 w-4 text-green-600"/>
                } else if (activity.action === "UPDATE") {
                  icon = <PencilRulerIcon className="h-4 w-4 text-blue-600"/>
                } else if (activity.action === "DELETE") {
                  icon = <TrashIcon className="h-4 w-4 text-red-600"/>
                }

                return (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                        {icon}
                      </div>
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">{activity.description}</p>
                      <p className="text-sm text-muted-foreground">Acción: {activity.action}</p>
                      <p className="text-sm text-muted-foreground">por: {activity.user?.fullName}</p>
                      <p className="text-xs text-muted-foreground">{time}</p>
                    </div>
                  </div>
                )
              })}
              <Button variant="link" asChild className="text-sm text-muted-foreground">
                <Link href="/audit-logs">Ver más actividad</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
