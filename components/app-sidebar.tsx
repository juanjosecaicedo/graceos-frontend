"use client"

import type * as React from "react"
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  Users,
  Calendar,
  DollarSign,
  UserCheck,
  MessageSquare,
  Home,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "@/components/ui/sidebar"

// This is sample data.
const data = {
  user: {
    name: "Pastor Juan",
    email: "pastor@iglesia.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Iglesia Central",
      logo: GalleryVerticalEnd,
      plan: "Principal",
    },
    {
      name: "Iglesia Norte",
      logo: AudioWaveform,
      plan: "Filial",
    },
    {
      name: "Célula Sur",
      logo: Command,
      plan: "Célula",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: Home,
      isActive: true,
    },
    {
      title: "Miembros",
      url: "/members",
      icon: Users,
      items: [
        {
          title: "Lista de Miembros",
          url: "/members",
        },
        {
          title: "Nuevo Miembro",
          url: "/members/new",
        },
        {
          title: "Seguimiento Espiritual",
          url: "/spiritual-tracking",
        },
      ],
    },
    {
      title: "Equipos y Ministerios",
      url: "/teams",
      icon: UserCheck,
      items: [
        {
          title: "Equipos",
          url: "/teams",
        },
        {
          title: "Voluntariado",
          url: "/volunteering",
        },
      ],
    },
    {
      title: "Eventos",
      url: "/events",
      icon: Calendar,
      items: [
        {
          title: "Calendario",
          url: "/events",
        },
        {
          title: "Asistencia",
          url: "/attendance",
        },
        {
          title: "Conferencias",
          url: "/conferences",
        },
      ],
    },
    {
      title: "Finanzas",
      url: "/finances",
      icon: DollarSign,
      items: [
        {
          title: "Ingresos y Gastos",
          url: "/finances",
        },
        {
          title: "Reportes",
          url: "/finances/reports",
        },
      ],
    },
    {
      title: "Comunicación",
      url: "#",
      icon: MessageSquare,
      items: [
        {
          title: "Noticias",
          url: "/news",
        },
        {
          title: "Publicaciones",
          url: "/posts",
        },
        {
          title: "Notificaciones",
          url: "/notifications",
        },
      ],
    },
    {
      title: "Recursos",
      url: "#",
      icon: BookOpen,
      items: [
        {
          title: "Biblioteca",
          url: "/library",
        },
        {
          title: "Inventario",
          url: "/inventory",
        },
      ],
    },
    {
      title: "Herramientas",
      url: "#",
      icon: Bot,
      items: [
        {
          title: "Generador QR",
          url: "/qr-generator",
        },
        {
          title: "Agenda Pastoral",
          url: "/pastoral-agenda",
        },
      ],
    },
    {
      title: "Administración",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "Usuarios",
          url: "/users",
        },
        {
          title: "Roles y Permisos",
          url: "/roles",
        },
        {
          title: "Iglesias",
          url: "/churches",
        },
        {
          title: "Responsables",
          url: "/church-responsibles",
        },
        {
          title: "Configuración",
          url: "/settings",
        },
      ],
    },
  ],
  projects: [
    {
      name: "Retiro de Jóvenes 2024",
      url: "#",
      icon: Frame,
    },
    {
      name: "Campaña de Oración",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Conferencia Anual",
      url: "#",
      icon: Map,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
