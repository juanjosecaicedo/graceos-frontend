"use client"

import { FolderKanban } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

const projects = [
  { id: 1, name: "Templo Central" },
  { id: 2, name: "Jóvenes" },
  { id: 3, name: "Misiones" },
]

export function NavProjects() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <FolderKanban className="size-4" />
          Proyectos
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {projects.map((p) => (
          <DropdownMenuItem key={p.id}>{p.name}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
