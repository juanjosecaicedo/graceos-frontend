import { CrudApi } from "@/lib/api/CrudApi"
import { AttendanceResource, AttendancesCollection, CreateData, Filters, ScanQrAttendanceData, UpdateData } from "../types"
import type {
  AttendanceTrend, GatheringFilters, GatheringRef, GatheringsPage, PeopleFilters, PeoplePage, RosterResponse, SaveRosterData, SaveRosterResponse,
} from "../types/gatherings"

class Attendances extends CrudApi<{ data: AttendanceResource }, AttendancesCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api/', 'attendances')
  }

  async getGatherings(filters: GatheringFilters & { before?: string }) {
    return this.request<GatheringsPage>(`${this.resourcePath}/gatherings?${this.createQueryStringFromFilters(filters)}`)
  }

  async getTrend(serviceId?: number) {
    return this.request<{ data: AttendanceTrend | null }>(
      `${this.resourcePath}/trend?${this.createQueryStringFromFilters({ service_id: serviceId })}`,
    )
  }

  async getPeople({ filter, ...filters }: PeopleFilters & { page: number }) {
    // Aparte: createQueryStringFromFilters descarta el valor "all".
    return this.request<PeoplePage>(
      `${this.resourcePath}/people?filter=${filter}&${this.createQueryStringFromFilters(filters)}`,
    )
  }

  async getRoster(ref: GatheringRef) {
    return this.request<RosterResponse>(`${this.resourcePath}/roster?${this.createQueryStringFromFilters(ref)}`)
  }

  async saveRoster(data: SaveRosterData) {
    return this.request<SaveRosterResponse>(`${this.resourcePath}/roster`, {
      method: 'PUT',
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
