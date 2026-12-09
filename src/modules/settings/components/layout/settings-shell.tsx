"use client"

import { SettingsUnsavedProvider } from "../../context/settings-unsaved-context"
import { SETTINGS_SECTION_COMPONENTS } from "../../config/settings-section-components"
import type { SettingsSectionSlug } from "../../config/settings-sections"
import { SettingsNav } from "./settings-nav"
import { SettingsSectionSelect } from "./settings-section-select"

/** Side menu (or section picker on phones) next to the active section. */
export function SettingsShell({ section }: { section: SettingsSectionSlug }) {
  const Section = SETTINGS_SECTION_COMPONENTS[section]

  return (
    <SettingsUnsavedProvider>
      <div className="flex flex-col gap-6 pb-6 lg:flex-row lg:items-start lg:gap-10">
        <SettingsNav active={section} />
        <SettingsSectionSelect active={section} />
        <main className="min-w-0 flex-1">
          <Section key={section} />
        </main>
      </div>
    </SettingsUnsavedProvider>
  )
}
