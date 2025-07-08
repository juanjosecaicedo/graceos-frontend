"use client"

import type React from "react"

import Link from "next/link"
import { cn } from "@/lib/utils"
import { Home, Users2, CalendarCheck, QrCode } from "lucide-react"

type NavItem = {
  href: string
  label: string
  icon: React.ElementType
}

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Inicio", icon: Home },
  { href: "/members", label: "Miembros", icon: Users2 },
  { href: "/events", label: "Eventos", icon: CalendarCheck },
  { href: "/qr-generator", label: "QR", icon: QrCode },
]

export function NavMain({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <nav className={cn("flex items-center gap-4 text-sm font-medium", className)} {...props}>
      {navItems.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
        >
          <Icon className="size-4" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  )
}
