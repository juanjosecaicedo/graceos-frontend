"use client"

import { Search } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTranslation } from "@/context/i18n-context"
import type { ChurchPickerState } from "../../hooks/useChurchPicker"
import { ALL } from "../../lib/picker"
import { DistrictChip } from "./district-chip"

export function ChurchPickerFilters({ picker }: { picker: ChurchPickerState }) {
  const { t } = useTranslation()
  const showDistricts = picker.districts.length > 1

  return (
    <div className="flex flex-col gap-3 border-b px-6 py-4">
      <div className="flex gap-2">
        <InputGroup className="h-11 flex-1">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            autoFocus
            value={picker.query}
            onChange={(event) => picker.setQuery(event.target.value)}
            placeholder={t("dashboard.scope.picker.search")}
            aria-label={t("dashboard.scope.picker.search")}
          />
        </InputGroup>

        {picker.types.length > 1 && (
          <Select value={picker.type} onValueChange={picker.setType}>
            <SelectTrigger className="h-11! w-auto max-sm:max-w-36" aria-label={t("dashboard.scope.picker.type_label")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>{t("dashboard.scope.picker.all_types")}</SelectItem>
              {picker.types.map((type) => (
                <SelectItem key={type} value={type}>
                  {t(`churches.types.${type}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {showDistricts && (
        <div className="flex items-center gap-2">
          <span className="shrink-0 text-xs font-semibold text-muted-foreground">
            {t("dashboard.scope.picker.district_label")}
          </span>
          <div
            role="group"
            aria-label={t("dashboard.scope.picker.district_label")}
            className="-my-1 flex gap-1.5 overflow-x-auto py-1 [scrollbar-width:none]"
          >
            <DistrictChip
              label={t("dashboard.scope.picker.all_districts")}
              count={picker.counts[ALL] ?? 0}
              active={picker.district === ALL}
              onClick={() => picker.setDistrict(ALL)}
            />
            {picker.districts.map((option) => (
              <DistrictChip
                key={option.key}
                label={option.name ?? t("dashboard.scope.picker.no_district")}
                count={picker.counts[option.key] ?? 0}
                dot={option.dot}
                active={picker.district === option.key}
                onClick={() => picker.setDistrict(option.key)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
