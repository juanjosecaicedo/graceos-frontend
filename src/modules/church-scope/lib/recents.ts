const KEY = "graceos:recent-churches"
const LIMIT = 3

/** Últimas sedes elegidas en este navegador, la más reciente primero. */
export function readRecentChurchIds(): number[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === "number") : []
  } catch {
    return []
  }
}

export function pushRecentChurchId(id: number) {
  try {
    const next = [id, ...readRecentChurchIds().filter((item) => item !== id)].slice(0, LIMIT)
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Sin almacenamiento (modo privado): los recientes son opcionales.
  }
}
