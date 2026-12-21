import type { UserChurch } from "@/modules/dashboard/types/scope"

export const ALL = "all"
export const NO_DISTRICT = "none"

/** Selección del diálogo: una sede, todas (solo en el selector global) o ninguna aún. */
export type PickerSelection = number | typeof ALL | undefined

// Clases completas (no interpoladas) para que Tailwind las detecte.
const TONES = [
  { avatar: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200", dot: "bg-blue-600" },
  { avatar: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200", dot: "bg-orange-600" },
  { avatar: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200", dot: "bg-violet-600" },
  { avatar: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200", dot: "bg-teal-600" },
  { avatar: "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-200", dot: "bg-pink-600" },
  { avatar: "bg-lime-100 text-lime-800 dark:bg-lime-950 dark:text-lime-200", dot: "bg-lime-600" },
]
const NEUTRAL = { avatar: "bg-muted text-muted-foreground", dot: "bg-muted-foreground" }

export interface DistrictOption {
  key: string
  name: string | null
  avatar: string
  dot: string
}

export const districtKey = (church: UserChurch) => String(church.district_id ?? NO_DISTRICT)

/** Distritos presentes en las sedes, por nombre, con "sin distrito" al final. */
export function districtsOf(churches: UserChurch[]): DistrictOption[] {
  const names = new Map<string, string | null>()
  churches.forEach((church) => names.set(districtKey(church), church.district_name))

  return [...names.entries()]
    .sort(([keyA, nameA], [keyB, nameB]) => {
      if (keyA === NO_DISTRICT) return 1
      if (keyB === NO_DISTRICT) return -1
      return (nameA ?? "").localeCompare(nameB ?? "")
    })
    .map(([key, name], index) => ({ key, name, ...(key === NO_DISTRICT ? NEUTRAL : TONES[index % TONES.length]) }))
}

const normalize = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()

/** Busca por nombre y ciudad, sin distinguir tildes ni mayúsculas. */
export function matchesQuery(church: UserChurch, query: string) {
  const needle = normalize(query)
  return !needle || normalize(`${church.name} ${church.city ?? ""}`).includes(needle)
}

const SKIP_WORDS = new Set(["iumec", "y", "de", "del", "la", "el", "-"])

export function churchInitials(name: string) {
  const words = name.split(/\s+/).filter((word) => word && !SKIP_WORDS.has(word.toLowerCase()))
  const source = words.length ? words : [name]
  const letters = source.length > 1 ? source[0][0] + source[1][0] : source[0].slice(0, 2)
  return letters.toUpperCase()
}
