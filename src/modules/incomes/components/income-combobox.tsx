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
import { useIncomes } from "../hooks/useIncomeQueries"
import { Income } from "../types/incomes"
import { format } from "date-fns"

interface IncomeComboboxProps {
  value?: number
  onSelect: (income: Income | null) => void
  disabled?: boolean
  uninvoiced?: boolean
  churchId?: number
}

export function IncomeCombobox({
  value,
  onSelect,
  disabled = false,
  uninvoiced = false,
  churchId
}: IncomeComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const comboboxId = React.useId()

  const { data, isLoading } = useIncomes({
    search: search,
    page: 1,
    perPage: 20,
    churchId: churchId,
    ...(uninvoiced ? { uninvoiced: true } : {}),
  })

  const selectedIncome = data?.data.find((income: Income) => income.id === value)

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
            ? selectedIncome
              ? `${selectedIncome.name} - $${selectedIncome.amount}`
              : "Seleccionar ingreso..."
            : "Seleccionar ingreso (opcional)..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent id={comboboxId} className="w-[400px] p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Buscar por nombre..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            {isLoading ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                Cargando ingresos...
              </div>
            ) : (
              <>
                <CommandEmpty>No se encontraron ingresos.</CommandEmpty>
                <CommandGroup>
                  <CommandItem
                    value="clear"
                    onSelect={() => {
                      onSelect(null)
                      setOpen(false)
                    }}
                  >
                    <span className="text-muted-foreground">Limpiar selección</span>
                  </CommandItem>
                  {data?.data.map((income: Income) => (
                    <CommandItem
                      key={income.id}
                      value={income.id.toString()}
                      onSelect={() => {
                        onSelect(income)
                        setOpen(false)
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          value === income.id ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <div className="flex flex-col flex-1">
                        <span className="font-medium">{income.name}</span>
                        <span className="text-xs text-muted-foreground">
                          ${income.amount} - {format(new Date(income.date), 'dd/MM/yyyy')}
                          {income.category && ` - ${income.category.name}`}
                          {income.donor && ` - ${income.donor}`}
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
