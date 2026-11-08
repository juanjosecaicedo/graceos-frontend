import { Check } from "lucide-react"
import { format } from "date-fns"
import { cn } from "cn"
import { CommandItem } from "@/components/ui/command"
import type { ExpenseResource } from "../types/expenses"

interface ExpenseComboboxItemProps {
  expense: ExpenseResource
  isSelected: boolean
  onSelect: (expense: ExpenseResource) => void
}

export function ExpenseComboboxItem({ expense, isSelected, onSelect }: ExpenseComboboxItemProps) {
  const dateFormatted = format(new Date(expense.attributes.date), "dd/MM/yyyy")
  const catName = expense.attributes.category?.data?.name

  return (
    <CommandItem value={expense.id} onSelect={() => onSelect(expense)}>
      <Check className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0")} />
      <div className="flex flex-col flex-1">
        <span className="font-medium">{expense.attributes.name}</span>
        <span className="text-xs text-muted-foreground">
          ${expense.attributes.amount} - {dateFormatted}
          {catName && ` - ${catName}`}
        </span>
      </div>
    </CommandItem>
  )
}

