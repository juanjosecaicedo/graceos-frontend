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
import type { IncomeResource } from "@/modules/incomes/types/incomes"
import type { TFunction } from "@/context/i18n-context"

interface IncomesCustomActionsProps {
  income: IncomeResource
  onSendToSiigo: (income: IncomeResource) => void
  t: TFunction
}

export function IncomesCustomActions({ income, onSendToSiigo, t }: IncomesCustomActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={t("incomes.table.open_actions", { name: income.attributes.name })}>
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("incomes.table.actions")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {income.attributes.status !== "sent" && (
          <DropdownMenuItem onClick={() => onSendToSiigo(income)}>
            <Send className="mr-2 h-4 w-4" aria-hidden="true" />
            {t("incomes.table.send_to_siigo")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

