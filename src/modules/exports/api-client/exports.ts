import { BaseApi } from "@/lib/api/baseApi"
import type { LaravelExportSchema, LaravelExportPreview } from "@/types/export"

class ExportsApi extends BaseApi {
  constructor() {
    super("/api/")
  }

  async getSchema(): Promise<LaravelExportSchema> {
    return this.request<LaravelExportSchema>("export/schema")
  }

  async getPreview(
    entity: string,
    filters: Record<string, string> = {},
    page = 1,
    per_page = 10
  ): Promise<LaravelExportPreview> {
    const params = new URLSearchParams()
    params.set("entity", entity)
    params.set("page", String(page))
    params.set("per_page", String(per_page))

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "" && value !== "all") {
        params.set(key, value)
      }
    })

    return this.request<LaravelExportPreview>(`export/preview?${params.toString()}`)
  }

  buildExportUrl(
    entity: string,
    filters: Record<string, string> = {},
    format: "csv" | "xlsx" = "xlsx"
  ): string {
    const params = new URLSearchParams()
    params.set("entity", entity)
    params.set("format", format)

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "" && value !== "all") {
        params.set(key, value)
      }
    })

    return `/api/export?${params.toString()}`
  }
}

export const exportsApi = new ExportsApi()
