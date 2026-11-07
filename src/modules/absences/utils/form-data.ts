export function buildAbsenceFormData(
  data: Record<string, unknown>,
  options?: { method?: "PUT"; excludeKeys?: string[] }
): FormData {
  const formData = new FormData()
  if (options?.method) {
    formData.append("_method", options.method)
  }

  const excluded = new Set(options?.excludeKeys ?? [])

  Object.entries(data).forEach(([key, val]) => {
    if (excluded.has(key) || val === undefined || val === null) return
    if (key === "certificate" && val instanceof File) {
      formData.append("certificate", val)
    } else if (typeof val === "boolean") {
      formData.append(key, val ? "1" : "0")
    } else {
      formData.append(key, String(val))
    }
  })

  return formData
}

