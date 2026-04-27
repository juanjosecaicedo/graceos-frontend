"use client"

import type * as React from "react"
import {
  Calendar,
  CreditCard,
  Heart,
  Home,
  Newspaper,
  Settings,
  Shield,
  Users,
  Bell,
  UserCheck,
  CalendarDays,
  HeartHandshake,
  User,
  UserCircle,
  ChevronUp,
  Package,
  Building,
  UserCog,
  QrCode,
  CalendarCog,
  Notebook,
  LogsIcon,
  Building2,
  FolderOpenIcon,
  TrendingUp,
  TrendingDown,
  ChartNetwork,
  Clock,
  FileTextIcon,
  Download
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useAuth } from "@/context/auth-context"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { LogoutButton } from "@/components/auth/logout-button"
import { useSettings } from "@/context/settings-context";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";

const navigationItems = [
  {
    title: "Principal",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: Home, permissions: ["view_dashboard"], color: 'sky' },
      { title: "Notificaciones", url: "/notifications", icon: Bell, permissions: ["view_notifications"], color: 'red' },
    ],
  },
  {
    title: "Gestión",
    items: [
      { title: "Usuarios", url: "/users", icon: User, permissions: ["view_users"], color: 'green' },
      //{ title: "Finanzas", url: "/finances", icon: CreditCard, permissions: ["view_finances"] },
      { title: "Miembros", url: "/members", icon: Users, permissions: ["view_members"], color: 'blue' },
      { title: "Equipos", url: "/teams", icon: Users, permissions: ["view_teams"], color: 'teal' },
      { title: "Eventos", url: "/events", icon: Calendar, permissions: ["view_events"], color: 'blue' },
      { title: "Asistencia", url: "/attendance", icon: UserCheck, permissions: ["view_attendance"] },
      { title: "Inventario", url: "/inventory", icon: Package, permissions: ["view_inventory"] },
      { title: "Escuelas y Formación", url: "/schools-training", icon: Notebook, permissions: ["view_inventory"] },
    ],
  },
  {
    title: "Red de Iglesias",
    items: [
      { title: "Iglesias y Células", url: "/churches", icon: Building, permissions: ["view_churches"] },
      { title: 'Distritos', url: '/districts', icon: Building, permissions: ['view_districts'] },
      { title: "Responsables", url: "/church-responsibles", icon: UserCog, permissions: ["view_church_responsibles"] },
      { title: "Servicios", url: "/services", icon: CalendarCog, permissions: ["view_inventory"] },
      { title: "Noticias", url: "/news", icon: Newspaper, permissions: ["view_news"] },
    ],
  },
  {
    title: 'Finanzas',
    items: [
      { title: "Responsabilidades", url: "/finances/responsibilities", icon: UserCog, permissions: ["view_finances"] },
      { title: "Usuario Comercial", url: "/finances/commercial-users", icon: Building2, permissions: ["view_finances"] },
      { title: 'Ingresos', url: '/finances/incomes', icon: TrendingUp, permissions: ['view_finances'] },
      { title: 'Gastos', url: '/finances/expenses', icon: TrendingDown, permissions: ['view_finances'] },
      { title: 'Estadisticas', url: '/finances/stats', icon: ChartNetwork, permissions: ['view_finances'] },
      { title: 'Facturas', url: '/finances/invoices', icon: FileTextIcon, permissions: ['view_finances'] },
    ],
  },
  {
    title: "Pastoral",
    items: [
      { title: "Agenda de Citas", url: "/pastoral-agenda", icon: CalendarDays, permissions: ["view_pastoral_agenda"] },
      { title: "Seguimiento", url: "/spiritual-tracking", icon: Heart, permissions: ["view_spiritual_tracking"] },
      { title: "Voluntariado", url: "/volunteering", icon: HeartHandshake, permissions: ["view_volunteering"] },
    ],
  },
  {
    title: "Herramientas",
    items: [
      { title: "Generador QR", url: "/qr-generator", icon: QrCode, permissions: ["view_qr_codes"] },
      {
        title: "Plantillas de Comunicación",
        url: "/communication-templates",
        icon: Newspaper,
        permissions: ["view_communication_templates"]
      },
      {
        title: "Carpetas y Archivos",
        url: "/storage-manager",
        icon: FolderOpenIcon,
        permissions: ['view_folders']
      },
      { title: "Cron Jobs", url: "/jobs", icon: Clock, permissions: ["view_jobs"] },
      { title: "Exportaciones", url: "/exports", icon: Download, permissions: ["view_exports"], color: 'yellow' },
    ],
  },
  {
    title: "Administración",
    items: [
      { title: "Roles y Permisos", url: "/roles", icon: Shield, permissions: ["view_roles"] },
      { title: "Audit Logs", url: "/audit-logs", icon: LogsIcon, permissions: ["view_audit_logs"] },
      { title: "Configuración", url: "/settings", icon: Settings, permissions: ["view_settings"], color: 'slate' },
    ],
  },
]

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth()
  const { get } = useSettings()
  const { locale } = useTranslation()
  const pathname = usePathname()
  if (!user) return null

  const name = get<string>('app_name')
  const logo = get<string>('app_logo')

  // Helper to prefix URLs with locale
  const l = (url: string) => `/${locale}${url}`

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href={l("/dashboard")}>
                <div
                  className="flex aspect-square size-8 items-center justify-center rounded-lg">
                  {logo && (
                    <img src={logo} className="size-7" alt="logo" />
                  )}
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{name || ''}</span>
                  <span className="truncate text-xs">Sistema de Gestión</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {navigationItems.map((section) => {
          const visibleItems = section.items.filter((item) => {
            if (!item.permissions?.length) return true
            return item.permissions.some((p) => {
              if (user.additionalPermissions.includes(p)) return true
              return user.additionalPermissions.includes(p)
            })
          })
          if (visibleItems.length === 0) return null

          return (
            <SidebarGroup key={section.title}>
              <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {visibleItems.map((item) => {
                    const isActive = pathname === l(item.url).split('?')[0]
                    return (
                      <SidebarMenuItem key={item.title}>
                        <PermissionGuard permissions={item.permissions}>
                          <SidebarMenuButton asChild
                            className={isActive ? "border-l-2 border-primary bg-sidebar-accent text-sidebar-accent-foreground" : ""}>
                            <Link href={l(item.url)}>
                              <item.icon />
                              <span>{item.title}</span>
                            </Link>
                          </SidebarMenuButton>
                        </PermissionGuard>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )
        })}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <Avatar className="h-8 w-8 rounded-lg">
                    {user.avatar ? (
                      <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.firstName} />
                    ) : (
                      <AvatarFallback className="rounded-lg" style={{ backgroundColor: user.color }}>
                        {user.firstName[0]}
                        {user.lastName[0]}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">
                      {user.firstName} {user.lastName}
                    </span>
                    <div className="flex items-center space-x-1">
                      <span className="truncate text-xs">{user.role?.name}</span>
                      {user.status === "pendiente" && (
                        <Badge variant="secondary" className="text-xs">
                          Pendiente
                        </Badge>
                      )}
                    </div>
                  </div>
                  <ChevronUp className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>

              <DropdownMenuContent side="bottom" align="end" sideOffset={4} className="min-w-56">
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar className="h-8 w-8 rounded-lg">
                      {user.avatar ? (
                        <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.firstName} />
                      ) : (
                        <AvatarFallback className="rounded-lg" style={{ backgroundColor: user.color }}>
                          {user.firstName[0]}
                          {user.lastName[0]}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">
                        {user.firstName} {user.lastName}
                      </span>
                      <span className="truncate text-xs">{user.email}</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={l("/profile")} className="cursor-pointer">
                    <UserCircle className="mr-2 h-4 w-4" />
                    Mi Perfil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={l("/settings")} className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    Configuración
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <LogoutButton />
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
