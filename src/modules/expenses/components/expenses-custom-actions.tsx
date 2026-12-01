import { Button } from "@/components/ui/button"
import { Send, MoreHorizontal } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { ExpenseResource } from "@/modules/expenses/types/expenses"
import type { TFunction } from "@/context/i18n-context"

interface ExpensesCustomActionsProps {
  expense: ExpenseResource
  billingSoftware?: string | null
  onSendToSiigo: (expense: ExpenseResource) => void
  t: TFunction
}

export function ExpensesCustomActions({
  expense,
  billingSoftware,
  onSendToSiigo,
  t,
}: ExpensesCustomActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("expenses.table.actions")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {billingSoftware === "siigo" && expense.attributes.status !== "sent" && (
          <DropdownMenuItem onClick={() => onSendToSiigo(expense)}>
            <Send className="mr-2 h-4 w-4" />
            {t("expenses.table.send_to_siigo")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

