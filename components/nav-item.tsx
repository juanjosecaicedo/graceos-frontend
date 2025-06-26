"use client"

import type React from "react"

import Link from "next/link"
import { cn } from "@/lib/utils"

export interface NavItemProps {
  href: string
  label: string
  icon?: React.ReactNode
  className?: string
}

/**
 * NavItem – enlace de navegación reutilizable para el sidebar o menús.
 */
export function NavItem({ href, label, icon, className }: NavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted",
        className,
      )}
    >
      {icon}
      <span>{label}</span>
    </Link>
  )
}
