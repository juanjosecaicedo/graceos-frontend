'use client'

import * as React from "react"
import { Check, ChevronsUpDown, Loader2 } from "lucide-react"
import { cn } from "cn"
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
import { useExpenses, useNotInvoicedExpenses } from "../hooks/useExpensesQueries"
import { ExpenseResource } from "../types/expenses"
import { format } from "date-fns"
import { useTranslation } from "@/context/i18n-context"

interface ExpenseComboboxProps {
  value?: string
  onSelect: (expense: ExpenseResource | null) => void
  disabled?: boolean
  uninvoiced?: boolean
  churchId?: number
}

export function ExpenseCombobox({
  value,
  onSelect,
  disabled = false,
  uninvoiced = false,
  churchId,
}: ExpenseComboboxProps) {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const comboboxId = React.useId()

  const not_invoiced_query = useNotInvoicedExpenses(
    { search, page: 1, per_page: 20, church_id: churchId },
    { enabled: uninvoiced },
  )
  const regular_query = useExpenses(
    { search, page: 1, perPage: 20, church_id: churchId },
    { enabled: !uninvoiced },
  )
  const { data, isLoading } = uninvoiced ? not_invoiced_query : regular_query

  const selectedExpense = data?.data.find(
    (expense: ExpenseResource) => expense.id === value,
  )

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
            ? selectedExpense
              ? `${selectedExpense.attributes.name} - $${selectedExpense.attributes.amount}`
              : t("expenses.form.select_expense")
            : t("expenses.form.select_expense_optional")}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent id={comboboxId} className="w-[400px] p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t("expenses.table.search_placeholder")}
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            {isLoading ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                {t("expenses.form.loading_expenses")}
              </div>
            ) : (
              <>
                <CommandEmpty>
                  {t("expenses.table.empty_message")}
                </CommandEmpty>
                <CommandGroup>
                  <CommandItem
                    value="clear"
                    onSelect={() => {
                      onSelect(null)
                      setOpen(false)
                    }}
                  >
                    <span className="text-muted-foreground">
                      {t("expenses.form.clear_selection")}
                    </span>
                  </CommandItem>
                  {data?.data.map((expense: ExpenseResource) => (
                    <CommandItem
                      key={expense.id}
                      value={expense.id}
                      onSelect={() => {
                        onSelect(expense)
                        setOpen(false)
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          value === expense.id ? "opacity-100" : "opacity-0",
                        )}
                      />
                      <div className="flex flex-col flex-1">
                        <span className="font-medium">{expense.attributes.name}</span>
                        <span className="text-xs text-muted-foreground">
                          ${expense.attributes.amount} - {format(new Date(expense.attributes.date), "dd/MM/yyyy")}
                          {expense.attributes.category?.data?.name && ` - ${expense.attributes.category.data.name}`}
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
