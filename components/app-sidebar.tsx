"use client"

import type * as React from "react"
import {
  Calendar,
  Church,
  CreditCard,
  FileText,
  Heart,
  Home,
  Newspaper,
  Settings,
  Shield,
  Users,
  Video,
  Bell,
  BookOpen,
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
import { useAuth } from "@/lib/auth-context"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { LogoutButton } from "@/components/auth/logout-button"

const navigationItems = [
  {
    title: "Principal",
    items: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: Home,
        permissions: ["dashboard.read"],
      },
      {
        title: "Notificaciones",
        url: "/notifications",
        icon: Bell,
        permissions: ["notifications.read"],
      },
    ],
  },
  {
    title: "Gestión",
    items: [
      {
        title: "Usuarios",
        url: "/users",
        icon: User,
        permissions: ["users.read"],
      },
      {
        title: "Finanzas",
        url: "/finances",
        icon: CreditCard,
        permissions: ["finances.read"],
      },
      {
        title: "Miembros",
        url: "/members",
        icon: Users,
        permissions: ["members.read"],
      },
      {
        title: "Equipos",
        url: "/teams",
        icon: Users,
        permissions: ["teams.read"],
      },
      {
        title: "Eventos",
        url: "/events",
        icon: Calendar,
        permissions: ["events.read"],
      },
      {
        title: "Asistencia",
        url: "/attendance",
        icon: UserCheck,
        permissions: ["attendance.read"],
      },
      {
        title: "Inventario",
        url: "/inventory",
        icon: Package,
        permissions: ["inventory.read"],
      },
    ],
  },
  {
    title: "Red de Iglesias",
    items: [
      {
        title: "Iglesias y Células",
        url: "/churches",
        icon: Building,
        permissions: ["churches.read"],
      },
      {
        title: "Responsables",
        url: "/church-responsibles",
        icon: UserCog,
        permissions: ["church-responsibles.read"],
      },
    ],
  },
  {
    title: "Herramientas",
    items: [
      {
        title: "Generador QR",
        url: "/qr-generator",
        icon: QrCode,
        permissions: ["qr-generator.read"],
      },
    ],
  },
  {
    title: "Contenido",
    items: [
      {
        title: "Noticias",
        url: "/news",
        icon: Newspaper,
        permissions: ["news.read"],
      },
      {
        title: "Publicaciones",
        url: "/posts",
        icon: FileText,
        permissions: ["posts.read"],
      },
      {
        title: "Conferencias",
        url: "/conferences",
        icon: Video,
        permissions: ["conferences.read"],
      },
      {
        title: "Biblioteca",
        url: "/library",
        icon: BookOpen,
        permissions: ["library.read"],
      },
    ],
  },
  {
    title: "Pastoral",
    items: [
      {
        title: "Agenda Pastoral",
        url: "/pastoral-agenda",
        icon: CalendarDays,
        permissions: ["pastoral-agenda.read"],
      },
      {
        title: "Seguimiento",
        url: "/spiritual-tracking",
        icon: Heart,
        permissions: ["spiritual-tracking.read"],
      },
      {
        title: "Voluntariado",
        url: "/volunteering",
        icon: HeartHandshake,
        permissions: ["volunteering.read"],
      },
    ],
  },
  {
    title: "Administración",
    items: [
      {
        title: "Roles y Permisos",
        url: "/roles",
        icon: Shield,
        permissions: ["roles.read"],
      },
      {
        title: "Configuración",
        url: "/settings",
        icon: Settings,
        permissions: ["settings.read"],
      },
    ],
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user, role } = useAuth()

  if (!user) return null

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Church className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Iglesia Admin</span>
                  <span className="truncate text-xs">Sistema de Gestión</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {navigationItems.map((section) => {
          // Filtrar items que el usuario puede ver
          const visibleItems = section.items.filter((item) => {
            // Si no hay permisos requeridos, mostrar el item
            if (!item.permissions || item.permissions.length === 0) return true
            // Verificar si el usuario tiene al menos uno de los permisos requeridos
            return item.permissions.some((permission) => {
              if (user.additionalPermissions.includes(permission)) return true
              if (role?.permissions.includes("*")) return true
              return role?.permissions.includes(permission)
            })
          })

          // Si no hay items visibles, no mostrar la sección
          if (visibleItems.length === 0) return null

          return (
            <SidebarGroup key={section.title}>
              <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {visibleItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <PermissionGuard permissions={item.permissions}>
                        <SidebarMenuButton asChild>
                          <Link href={item.url}>
                            <item.icon />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </PermissionGuard>
                    </SidebarMenuItem>
                  ))}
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
                    <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.firstName} />
                    <AvatarFallback className="rounded-lg">
                      {user.firstName[0]}
                      {user.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">
                      {user.firstName} {user.lastName}
                    </span>
                    <div className="flex items-center space-x-1">
                      <span className="truncate text-xs">{role?.name}</span>
                      {user.status === "pending" && (
                        <Badge variant="secondary" className="text-xs">
                          Pendiente
                        </Badge>
                      )}
                    </div>
                  </div>
                  <ChevronUp className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                side="bottom"
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.firstName} />
                      <AvatarFallback className="rounded-lg">
                        {user.firstName[0]}
                        {user.lastName[0]}
                      </AvatarFallback>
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
                  <Link href="/profile" className="cursor-pointer">
                    <UserCircle className="mr-2 h-4 w-4" />
                    Mi Perfil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings" className="cursor-pointer">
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
