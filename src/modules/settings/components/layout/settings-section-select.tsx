"use client"

import { useRouter } from "next/navigation"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTranslation } from "@/context/i18n-context"
import { useSettingsUnsaved } from "../../context/settings-unsaved-context"
import {
  SETTINGS_SECTION_GROUPS, settingsSectionPath, type SettingsSectionSlug,
} from "../../config/settings-sections"

/** Section picker used instead of the side menu on small screens. */
export function SettingsSectionSelect({ active }: { active: SettingsSectionSlug }) {
  const { t } = useTranslation()
  const router = useRouter()
  const { confirmLeave } = useSettingsUnsaved()

  return (
    <div className="lg:hidden">
      <Select
        value={active}
        onValueChange={(slug) => confirmLeave(() => router.push(settingsSectionPath(slug as SettingsSectionSlug)))}
      >
        <SelectTrigger className="w-full font-medium" aria-label={t("settings.nav.section_label")}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SETTINGS_SECTION_GROUPS.map((group) => (
            <SelectGroup key={group.titleKey}>
              <SelectLabel>{t(group.titleKey)}</SelectLabel>
              {group.sections.map((s) => (
                <SelectItem key={s.slug} value={s.slug}>{t(`settings.sections.${s.key}.title`)}</SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
