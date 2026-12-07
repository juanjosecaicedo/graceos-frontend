"use client"

import { Check, ChevronsUpDown, Church } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useTranslation } from "@/context/i18n-context"
import { useSelectedChurch } from "../../hooks/useSelectedChurch"

export function ChurchSwitcher() {
  const { t } = useTranslation()
  const { church, churches, setChurchId } = useSelectedChurch()
  const meta = churches?.meta
  const options = [
    {
      id: undefined,
      name: t("dashboard.scope.all"),
      meta: meta && t("dashboard.scope.summary", { churches: meta.total_churches, members: meta.total_members }),
    },
    ...(churches?.data ?? []).map((item) => ({
      id: item.id as number | undefined,
      name: item.name,
      meta: t("dashboard.scope.members", { members: item.members_count }),
    })),
  ]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex min-h-11 w-full items-center gap-2.5 rounded-[10px] border bg-muted/40 px-2.5 py-1.5 text-left group-data-[collapsible=icon]:hidden">
        <Church className="size-4 shrink-0 text-primary" />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] text-muted-foreground">{t("dashboard.scope.label")}</span>
          <span className="block truncate text-[13px] font-medium">{church?.name ?? t("dashboard.scope.all")}</span>
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-80 w-60 overflow-y-auto">
        {options.map((option) => (
          <DropdownMenuItem key={option.id ?? "all"} onSelect={() => setChurchId(option.id)} className="min-h-10 gap-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px]">{option.name}</span>
              <span className="block text-xs text-muted-foreground">{option.meta}</span>
            </span>
            {option.id === church?.id && <Check className="size-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
