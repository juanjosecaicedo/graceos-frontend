"use client"

import type * as React from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

export interface NavItemProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
  label: string
  icon?: React.ReactNode
  active?: boolean
}

export function NavItem({ href, label, icon, active, className, ...props }: NavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted",
        active && "bg-muted text-primary",
        className,
      )}
      {...props}
    >
      {icon && <span className="size-4">{icon}</span>}
      <span>{label}</span>
    </Link>
  )
}

export default NavItem
