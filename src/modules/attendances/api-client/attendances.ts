import { CrudApi } from "@/lib/api/CrudApi"
import { AttendanceResource, AttendancesCollection, BulkCreateData, CreateData, Filters, ScanQrAttendanceData, UpdateData } from "../types"

class Attendances extends CrudApi<{ data: AttendanceResource }, AttendancesCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api/', 'attendances')
  }

  async bulkCreate(data: BulkCreateData): Promise<{ data: AttendanceResource[] }> {
    return this.request<{ data: AttendanceResource[] }>(`${this.resourcePath}/bulk`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async scanQr(data: ScanQrAttendanceData): Promise<{ data: AttendanceResource; message?: string }> {
    return this.request<{ data: AttendanceResource; message?: string }>(`${this.resourcePath}/scan-qr`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }
}

export const attendancesApi = new Attendances()
