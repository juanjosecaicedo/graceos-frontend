"use client"

import type React from "react"

import { Building2 } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

type Team = { id: number; name: string }

const teams: Team[] = [
  { id: 1, name: "Alabanza" },
  { id: 2, name: "Voluntarios" },
  { id: 3, name: "Multimedia" },
]

export function TeamSwitcher({ className }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={className}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-2">
            <Building2 className="size-4" />
            Seleccionar equipo
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          {teams.map((team) => (
            <DropdownMenuItem key={team.id}>{team.name}</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
