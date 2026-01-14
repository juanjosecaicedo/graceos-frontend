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
  UserPlus,
  CalendarPlus,
  FileText,
  Heart,
  Calendar1Icon,
  ChurchIcon,
  TrendingDown,
  SquareArrowOutUpRightIcon,
  LandPlotIcon
} from "lucide-react"
import {useAuth} from "@/context/auth-context"
import {LogoutButton} from "@/components/auth/logout-button"
import Link from "next/link"

import {IncomeExpensesChart} from "@/components/charts/income-expenses-chart"
import {AttendanceChart} from "@/components/charts/attendance-chart"
import {DonationsPieChart} from "@/components/charts/donations-pie-chart"
import {MembersGrowthChart} from "@/components/charts/members-growth-chart"
import {EventsChart} from "@/components/charts/events-chart"
import {formatPrice} from "@/lib/utils";
import LoadingSpinner from "@/components/loading-spinner";
import {useStatistics} from "@/hooks/queries/useStatistics";
import RecentActivities from "@/app/(dashboard)/dashboard/components/recentActivities";
import TodaysBirthdays from "@/modules/members/components/todaysBirthdays";

export default function DashboardPage() {
  const {user, hasPermission} = useAuth()
  if (!user) return <div></div>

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
      permission: "view_news",
      color: "text-purple-600",
    },
    {
      title: "Gestionar Ingresos",
      description: "Registrar nuevos ingresos",
      icon: TrendingUp,
      href: "/finances/incomes",
      permission: "view_incomes",
      color: "text-blue-600",
    },
    {
      title: "Gestionar Servicios",
      description: "Crear nuevos servicios",
      icon: Calendar1Icon,
      href: "/services",
      permission: "view_services",
      color: "text-blue-600",
    },
    {
      title: "Gestionar Gastos",
      description: "Registrar nuevos gastos",
      icon: TrendingDown,
      href: "/finances/expenses",
      permission: "view_expenses",
      color: "text-red-600",
    },
    {
      title: "Iglesias",
      description: "Gestionar las iglesias",
      icon: ChurchIcon,
      href: "/churches",
      permission: "view_churches",
      color: "text-green-600",
    }
  ]


  const {data, isLoading: loading} = useStatistics({})
  const {data: statistics} = data || {}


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

      <TodaysBirthdays />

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
              <LandPlotIcon className="h-5 w-5"/>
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
                          <SquareArrowOutUpRightIcon className="h-4 w-4"/>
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
        <RecentActivities />
      </div>
    </div>
  )
}
