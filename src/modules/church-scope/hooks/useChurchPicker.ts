import { useDeferredValue, useMemo, useState } from "react"
import type { UserChurch } from "@/modules/dashboard/types/scope"
import { ALL, districtKey, districtsOf, matchesQuery, type PickerSelection } from "../lib/picker"

/** Estado de búsqueda, filtros y selección del diálogo de sede. */
export function useChurchPicker(churches: UserChurch[], initial: PickerSelection) {
  const [query, setQuery] = useState("")
  const [district, setDistrict] = useState(ALL)
  const [type, setType] = useState(ALL)
  const [selection, setSelection] = useState<PickerSelection>(initial)
  const search = useDeferredValue(query)

  const districts = useMemo(() => districtsOf(churches), [churches])
  const types = useMemo(() => [...new Set(churches.map((church) => church.type))], [churches])

  const matching = useMemo(
    () => churches.filter((church) => matchesQuery(church, search) && (type === ALL || church.type === type)),
    [churches, search, type],
  )

  const groups = useMemo(
    () =>
      districts
        .filter((option) => district === ALL || option.key === district)
        .map((option) => ({ district: option, items: matching.filter((church) => districtKey(church) === option.key) }))
        .filter((group) => group.items.length > 0),
    [districts, district, matching],
  )

  const counts = useMemo(() => {
    const result: Record<string, number> = { [ALL]: matching.length }
    matching.forEach((church) => {
      const key = districtKey(church)
      result[key] = (result[key] ?? 0) + 1
    })
    return result
  }, [matching])

  const clearFilters = () => {
    setQuery("")
    setDistrict(ALL)
    setType(ALL)
  }

  return {
    query,
    setQuery,
    district,
    setDistrict,
    type,
    setType,
    selection,
    setSelection,
    districts,
    types,
    groups,
    counts,
    shown: groups.reduce((total, group) => total + group.items.length, 0),
    isFiltering: Boolean(search.trim()) || district !== ALL || type !== ALL,
    clearFilters,
  }
}

export type ChurchPickerState = ReturnType<typeof useChurchPicker>
