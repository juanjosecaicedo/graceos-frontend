'use client'

import * as React from "react"
import { Check, ChevronsUpDown, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useCommercialUsersQuery } from "../hooks/useCommercialUsersQueries"
import { CommercialUserResource } from "../types/commercial-users"

interface CommercialUserComboboxProps {
  value?: string
  onSelect: (user: CommercialUserResource | null) => void
  disabled?: boolean
}

export function CommercialUserCombobox({
  value,
  onSelect,
  disabled = false
}: CommercialUserComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const comboboxId = React.useId()

  const { data, isLoading } = useCommercialUsersQuery({
    search: search,
    page: 1,
    perPage: 100
  })

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-controls={comboboxId}
          className="w-full justify-between"
          disabled={disabled}
        >
          {value
            ? data?.data.find((user) => user.id === value)?.attributes.name || "Seleccionar usuario..."
            : "Seleccionar usuario comercial..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent id={comboboxId} className="w-[400px] p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Buscar por nombre o documento..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            {isLoading ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                Cargando usuarios...
              </div>
            ) : (
              <>
                <CommandEmpty>No se encontraron usuarios.</CommandEmpty>
                <CommandGroup>
                  {data?.data.map((user) => (
                    <CommandItem
                      key={user.id}
                      value={user.id}
                      onSelect={() => {
                        onSelect(user)
                        setOpen(false)
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          value === user.id ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <div className="flex flex-col">
                        <span>{user.attributes.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {user.attributes.document} - {user.attributes.contact_information?.data?.attributes.email}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
