import { BaseApi } from "@/lib/api/baseApi"
import { SpiritualTrackingCollection, SpiritualTrackingFilters } from "../types"

class SpiritualTrackingApi extends BaseApi {
  constructor() {
    super("/api")
  }

  async index(filters: SpiritualTrackingFilters): Promise<SpiritualTrackingCollection> {
    const qs = this.createQueryStringFromFilters(filters)
    return this.request<SpiritualTrackingCollection>(`/spiritual-tracking${qs ? `?${qs}` : ""}`)
  }
}

export const spiritualTrackingApi = new SpiritualTrackingApi()
