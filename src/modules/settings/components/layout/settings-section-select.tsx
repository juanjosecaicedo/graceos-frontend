"use client"

import { useRouter } from "next/navigation"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTranslation } from "@/context/i18n-context"
import { usePermissions } from "@/components/auth/permission-guard"
import { useSettingsUnsaved } from "../../context/settings-unsaved-context"
import {
  canAccessSettingsSection, SETTINGS_SECTION_GROUPS, settingsSectionPath,
  type SettingsSectionSlug,
} from "../../config/settings-sections"

/** Section picker used instead of the side menu on small screens. */
export function SettingsSectionSelect({ active }: { active: SettingsSectionSlug }) {
  const { t } = useTranslation()
  const { isSystem, hasPermission } = usePermissions()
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
          {SETTINGS_SECTION_GROUPS.map((group) => {
            const sections = group.sections.filter((section) =>
              canAccessSettingsSection(section, isSystem, hasPermission),
            )
            if (sections.length === 0) return null

            return (
              <SelectGroup key={group.titleKey}>
                <SelectLabel>{t(group.titleKey)}</SelectLabel>
                {sections.map((s) => (
                  <SelectItem key={s.slug} value={s.slug}>
                    {t(`settings.sections.${s.key}.title`)}
                  </SelectItem>
                ))}
              </SelectGroup>
            )
          })}
        </SelectContent>
      </Select>
    </div>
  )
}
