"use client"

import { useMemo, useState } from "react"
import { usePermissions } from "@/components/auth/permission-guard"
import { useTranslation } from "@/context/i18n-context"
import {
  canAccessSettingsSection,
  SETTINGS_SECTION_GROUPS,
  type SettingsSection,
} from "../config/settings-sections"

const normalize = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

export interface SettingsSearchHit extends SettingsSection {
  /** The keyword that matched, when it was not the section name itself. */
  match?: string
}

/** Filters the settings sections by name or by the settings they contain. */
export function useSettingsSearch() {
  const { t } = useTranslation()
  const { isSystem, hasPermission } = usePermissions()
  const [query, setQuery] = useState("")
  const q = normalize(query.trim())

  const groups = useMemo(() => SETTINGS_SECTION_GROUPS.map((group) => ({
    titleKey: group.titleKey,
    sections: group.sections.flatMap<SettingsSearchHit>((section) => {
      if (!canAccessSettingsSection(section, isSystem, hasPermission)) return []
      if (!q) return [section]
      if (normalize(t(`settings.sections.${section.key}.title`)).includes(q)) return [section]
      const match = t(`settings.sections.${section.key}.keywords`)
        .split(",").map((k) => k.trim()).find((k) => normalize(k).includes(q))
      return match ? [{ ...section, match }] : []
    }),
  })).filter((group) => group.sections.length > 0), [q, t, isSystem, hasPermission])

  return { query, setQuery, groups }
}
