"use client"

import { History } from "lucide-react"
import { useTranslation } from "@/context/i18n-context"
import type { UserChurch } from "@/modules/dashboard/types/scope"
import { useRecentChurches } from "../../hooks/useRecentChurches"

interface RecentsProps {
  churches: UserChurch[]
  onPick: (churchId: number) => void
  onConfirm: (churchId: number) => void
}

/** Atajos a las últimas sedes usadas. Clic marca; doble clic confirma. */
export function ChurchPickerRecents({ churches, onPick, onConfirm }: RecentsProps) {
  const { t } = useTranslation()
  const recents = useRecentChurches(churches)

  if (recents.length === 0 || churches.length <= 5) return null

  return (
    <div className="flex flex-col gap-2 px-3 pt-4">
      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {t("dashboard.scope.picker.recents")}
      </h3>
      <div className="flex flex-wrap gap-2">
        {recents.map((church) => (
          <button
            key={church.id}
            type="button"
            onClick={() => onPick(church.id)}
            onDoubleClick={() => onConfirm(church.id)}
            className="flex h-9 max-w-full items-center gap-1.5 rounded-full border bg-background px-3 text-[13px] outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <History className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            <span className="truncate">{church.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
