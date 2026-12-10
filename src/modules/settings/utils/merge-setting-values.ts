/**
 * Laravel returns every stored setting as text ("12", "true") and null for keys
 * without a value. This puts the loaded values over the form defaults, using each
 * default's type: numbers and booleans are converted, and null keeps the default.
 */
export function mergeSettingValues<T extends Record<string, unknown>>(defaults: T, data: Partial<Record<keyof T, unknown>>): T {
  const merged = { ...defaults } as Record<string, unknown>

  for (const [key, fallback] of Object.entries(defaults)) {
    const value = data[key as keyof T]
    if (value === null || value === undefined) continue

    if (typeof fallback === "number" && typeof value === "string") {
      const parsed = Number(value)
      if (value.trim() !== "" && !Number.isNaN(parsed)) merged[key] = parsed
    } else if (typeof fallback === "boolean" && typeof value === "string") {
      merged[key] = value === "true" || value === "1"
    } else {
      merged[key] = value
    }
  }

  return merged as T
}
