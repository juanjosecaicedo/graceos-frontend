import { CrudApi } from "@/lib/api/CrudApi"
import { QrCodeResource, QrCodesCollection, CreateData, Filters, UpdateData } from "../types"

class QrCodes extends CrudApi<{ data: QrCodeResource }, QrCodesCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api/', 'qr-codes')
  }

  async mine(filters: Filters = {}): Promise<QrCodesCollection> {
    const params = this.createQueryStringFromFilters(filters)
    const qs = params ? `?${params}` : ''
    return this.request<QrCodesCollection>(`qr-codes/mine${qs}`)
  }
}

export const qrCodesApi = new QrCodes()
