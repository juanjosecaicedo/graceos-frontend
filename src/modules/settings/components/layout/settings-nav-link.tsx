"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"
import { useSettingsUnsaved } from "../../context/settings-unsaved-context"
import { settingsSectionPath } from "../../config/settings-sections"
import type { SettingsSearchHit } from "../../hooks/useSettingsSearch"

export function SettingsNavLink({ section, active }: { section: SettingsSearchHit; active: boolean }) {
  const { t } = useTranslation()
  const router = useRouter()
  const { dirty, confirmLeave } = useSettingsUnsaved()
  const href = settingsSectionPath(section.slug)
  const Icon = section.icon

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      onClick={(e) => {
        if (active || !dirty) return
        e.preventDefault()
        confirmLeave(() => router.push(href))
      }}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        active && "bg-primary/10 font-medium text-primary hover:bg-primary/10 hover:text-primary",
      )}
    >
      <Icon className="size-4 shrink-0" />
      <span className="truncate">{t(`settings.sections.${section.key}.title`)}</span>
      {active && dirty && (
        <span className="ml-auto size-2 shrink-0 rounded-full bg-amber-500" aria-label={t("settings.nav.unsaved")} />
      )}
      {section.match && <span className="ml-auto truncate text-xs text-muted-foreground">{section.match}</span>}
    </Link>
  )
}
