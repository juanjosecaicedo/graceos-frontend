"use client"

import { Layers } from "lucide-react"
import { useTranslation } from "@/context/i18n-context"
import type { UserChurch, UserChurches } from "@/modules/dashboard/types/scope"
import type { ChurchPickerState } from "../../hooks/useChurchPicker"
import { ALL, type PickerSelection } from "../../lib/picker"
import { ChurchPickerEmpty } from "./church-picker-empty"
import { ChurchPickerRecents } from "./church-picker-recents"
import { ChurchPickerRow } from "./church-picker-row"

interface ListProps {
  picker: ChurchPickerState
  churches: UserChurch[]
  current?: number
  allowAll?: boolean
  meta?: UserChurches["meta"]
  onConfirm: (selection: PickerSelection) => void
}

export function ChurchPickerList({ picker, churches, current, allowAll, meta, onConfirm }: ListProps) {
  const { t } = useTranslation()
  const { selection, setSelection } = picker

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
      {!picker.isFiltering && (
        <ChurchPickerRecents churches={churches} onPick={setSelection} onConfirm={onConfirm} />
      )}

      {allowAll && !picker.isFiltering && (
        <div className="pt-3">
          <ChurchPickerRow
            title={t("dashboard.scope.all")}
            subtitle={meta && t("dashboard.scope.summary", { churches: meta.total_churches, members: meta.total_members })}
            icon={<Layers className="size-4" aria-hidden />}
            avatarClass="bg-primary/10 text-primary"
            selected={selection === ALL}
            isCurrent={current === undefined}
            onPick={() => setSelection(ALL)}
            onConfirm={() => onConfirm(ALL)}
          />
        </div>
      )}

      {picker.groups.map(({ district, items }) => (
        <section key={district.key} aria-label={district.name ?? t("dashboard.scope.picker.no_district")}>
          <h3 className="sticky top-0 z-10 flex items-center gap-2 bg-popover px-3 pt-4 pb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <span className={`size-2 rounded-full ${district.dot}`} aria-hidden />
            {district.name ?? t("dashboard.scope.picker.no_district")}
            <span className="font-normal normal-case">{items.length}</span>
          </h3>
          <div className="flex flex-col gap-0.5">
            {items.map((church) => (
              <ChurchPickerRow
                key={church.id}
                church={church}
                avatarClass={district.avatar}
                selected={selection === church.id}
                isCurrent={current === church.id}
                onPick={() => setSelection(church.id)}
                onConfirm={() => onConfirm(church.id)}
              />
            ))}
          </div>
        </section>
      ))}

      {picker.shown === 0 && <ChurchPickerEmpty onClear={picker.clearFilters} />}
    </div>
  )
}
