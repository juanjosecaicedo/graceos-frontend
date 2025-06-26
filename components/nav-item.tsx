"use client"

import Link from "next/link"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export interface NavItemProps {
  icon?: LucideIcon
  href: string
  label: string
  active?: boolean
  className?: string
}

/**
 * Enlace de navegación usado en barras laterales o menús.
 */
export function NavItem({
  icon: Icon,
  href,
  label,
  active,
  className,
}: NavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted",
        active ? "bg-muted text-foreground" : "text-muted-foreground",
        className,
      )}
    >
      {Icon && <Icon className="h-4 w-4" />}
      <span>{label}</span>
    </Link>
  )
}

/* También exportamos por defecto en caso de importación default */
export default NavItem
