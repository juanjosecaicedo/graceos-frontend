"use client"

import Link from "next/link"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useAuth } from "@/context/auth-context"
import { useTranslation } from "@/context/i18n-context"
import { QUICK_ACTIONS } from "./quick-actions"

export function CreateMenu() {
  const { t, locale } = useTranslation()
  const { hasPermission } = useAuth()
  const actions = QUICK_ACTIONS.filter((action) => hasPermission(action.permission))

  if (actions.length === 0) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="h-10 gap-1.5 rounded-[10px] sm:h-9">
          <Plus className="size-4" />
          {t("dashboard.create")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[260px]">
        {actions.map(({ key, href, icon: Icon }) => (
          <DropdownMenuItem key={key} asChild className="items-start gap-2.5 py-2">
            <Link href={`/${locale}${href}`}>
              <Icon className="mt-0.5 size-4 text-muted-foreground" />
              <span className="flex flex-col">
                <span className="text-[13px] font-medium">{t(`dashboard.quick_actions.${key}.title`)}</span>
                <span className="text-xs text-muted-foreground">{t(`dashboard.quick_actions.${key}.description`)}</span>
              </span>
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
