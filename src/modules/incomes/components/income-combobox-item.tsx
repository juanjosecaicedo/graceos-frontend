import { Check } from "lucide-react"
import { format } from "date-fns"
import { cn } from "cn"
import { CommandItem } from "@/components/ui/command"
import type { IncomeResource } from "../types/incomes"

interface IncomeComboboxItemProps {
  income: IncomeResource
  isSelected: boolean
  onSelect: (income: IncomeResource) => void
}

export function IncomeComboboxItem({ income, isSelected, onSelect }: IncomeComboboxItemProps) {
  const dateFormatted = format(new Date(income.attributes.date), "dd/MM/yyyy")
  const catName = income.attributes.category?.data?.attributes?.name
  const donor = income.attributes.donor

  return (
    <CommandItem value={income.id} onSelect={() => onSelect(income)}>
      <Check aria-hidden="true" className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0")} />
      <div className="flex flex-col flex-1">
        <span className="font-medium">{income.attributes.name}</span>
        <span className="text-xs text-muted-foreground">
          ${income.attributes.amount} - {dateFormatted}
          {catName && ` - ${catName}`}
          {donor && ` - ${donor}`}
        </span>
      </div>
    </CommandItem>
  )
}

