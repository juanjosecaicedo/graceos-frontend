"use client"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  count: number
  names: string[]
  saving?: boolean
  onDiscard: () => void
  onSave: () => void
}

const MAX_NAMES = 3

/** Floating bar shown while a settings section has unsaved changes. */
export function SettingsSaveBar({ count, names, saving, onDiscard, onSave }: Props) {
  const { t } = useTranslation()
  if (count === 0) return null

  const shown = names.slice(0, MAX_NAMES).join(", ")
  const extra = names.length - MAX_NAMES

  return (
    <div
      role="region"
      aria-label={t("settings.save_bar.label")}
      className="sticky bottom-20 z-30 flex flex-wrap sm:bottom-4 sm:mr-16 items-center justify-between gap-3 rounded-xl border bg-foreground px-4 py-3 text-background shadow-lg sm:pl-5"
    >
      <p className="min-w-0 text-sm">
        <span className="font-semibold">
          {t(count === 1 ? "settings.save_bar.changes_one" : "settings.save_bar.changes_other", { count })}
        </span>
        {shown && (
          <span className="opacity-75">
            {" · "}{shown}{extra > 0 && ` ${t("settings.save_bar.more", { count: extra })}`}
          </span>
        )}
      </p>
      <div className="flex w-full gap-2 sm:w-auto">
        <Button
          type="button"
          variant="outline"
          className="flex-1 border-background/30 bg-transparent text-background hover:bg-background/10 hover:text-background sm:flex-none"
          disabled={saving}
          onClick={onDiscard}
        >
          {t("settings.save_bar.discard")}
        </Button>
        <Button type="button" className="flex-1 sm:flex-none" disabled={saving} onClick={onSave}>
          {saving && <Spinner data-icon="inline-start" />}
          {saving ? t("settings.save_bar.saving") : t("settings.save_bar.save")}
        </Button>
      </div>
    </div>
  )
}
