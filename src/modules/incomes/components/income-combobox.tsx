"use client"

import * as React from "react"
import { ChevronsUpDown, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useIncomes, useNotInvoicedIncomes } from "../hooks/useIncomeQueries"
import { IncomeResource } from "../types/incomes"
import { useTranslation } from "@/context/i18n-context"
import { IncomeComboboxItem } from "./income-combobox-item"

interface IncomeComboboxProps {
  id?: string
  value?: string | number
  onSelect: (income: IncomeResource | null) => void
  disabled?: boolean
  uninvoiced?: boolean
  churchId?: number
  "aria-label"?: string
  "aria-invalid"?: boolean
}

export function IncomeCombobox({
  id,
  value,
  onSelect,
  disabled = false,
  uninvoiced = false,
  churchId,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
}: IncomeComboboxProps) {
  const { t } = useTranslation()
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const comboboxId = React.useId()

  const not_invoiced_query = useNotInvoicedIncomes({ search, page: 1, per_page: 20, church_id: churchId }, { enabled: uninvoiced })
  const regular_query = useIncomes({ search, page: 1, perPage: 20, church_id: churchId }, { enabled: !uninvoiced })
  const { data, isLoading } = uninvoiced ? not_invoiced_query : regular_query

  const selectedIncome = data?.data.find((income: IncomeResource) => income.id === String(value))

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-controls={comboboxId}
          aria-label={ariaLabel}
          aria-invalid={ariaInvalid}
          className="w-full justify-between"
          disabled={disabled}
        >
          {value
            ? selectedIncome
              ? `${selectedIncome.attributes.name} - $${selectedIncome.attributes.amount}`
              : t("incomes.combobox.placeholder")
            : t("incomes.combobox.placeholder_optional")}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent id={comboboxId} className="w-[400px] max-w-[calc(100vw-2rem)] p-0">
        <Command shouldFilter={false}>
          <CommandInput placeholder={t("incomes.combobox.search_placeholder")} value={search} onValueChange={setSearch} />
          <CommandList>
            {isLoading ? (
              <div role="status" aria-live="polite" className="py-6 text-center text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin inline" aria-hidden="true" />{t("incomes.combobox.loading")}
              </div>
            ) : (
              <>
                <CommandEmpty>{t("incomes.combobox.empty")}</CommandEmpty>
                <CommandGroup>
                  <CommandItem value="clear" onSelect={() => { onSelect(null); setOpen(false) }}>
                    <span className="text-muted-foreground">{t("incomes.combobox.clear")}</span>
                  </CommandItem>
                  {data?.data.map((income: IncomeResource) => (
                    <IncomeComboboxItem
                      key={income.id}
                      income={income}
                      isSelected={String(value) === income.id}
                      onSelect={(inc) => { onSelect(inc); setOpen(false) }}
                    />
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
