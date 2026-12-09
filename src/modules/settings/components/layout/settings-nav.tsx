"use client"

import { Search } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { useTranslation } from "@/context/i18n-context"
import { useSettingsSearch } from "../../hooks/useSettingsSearch"
import type { SettingsSectionSlug } from "../../config/settings-sections"
import { SettingsNavLink } from "./settings-nav-link"

export function SettingsNav({ active }: { active: SettingsSectionSlug }) {
  const { t } = useTranslation()
  const { query, setQuery, groups } = useSettingsSearch()

  return (
    <nav aria-label={t("settings.nav.label")} className="hidden w-60 shrink-0 flex-col gap-5 lg:flex">
      <InputGroup>
        <InputGroupAddon><Search /></InputGroupAddon>
        <InputGroupInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("settings.nav.search_placeholder")}
          aria-label={t("settings.nav.search_label")}
        />
      </InputGroup>
      {groups.map((group) => (
        <div key={group.titleKey} className="flex flex-col gap-0.5">
          <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t(group.titleKey)}
          </p>
          {group.sections.map((section) => (
            <SettingsNavLink key={section.slug} section={section} active={section.slug === active} />
          ))}
        </div>
      ))}
      {groups.length === 0 && (
        <p className="px-3 text-sm text-muted-foreground">{t("settings.nav.no_results", { search: query })}</p>
      )}
    </nav>
  )
}
