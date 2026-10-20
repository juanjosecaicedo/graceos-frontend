import { CrudApi } from "@/lib/api/CrudApi";
import { MemberBirthdayAttributes } from "@/modules/members/types";
import { AvailableMember, MemberResource, MembersCollection, Filters, CreateData, UpdateData, VisitorCreateData, VisitorFollowUpCreateData, VisitorFollowUpsCollection, VisitorFollowUpResource } from "@/modules/members/types/members";
import { MemberStats } from "@/modules/members/types/stats";
import { ApiCollection } from "@/types/Api";

export interface MemberLookupData {
  id: number | string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string;
  document_type: string;
  document_number: string;
  church_id: number | string | null;
  color?: string | null;
  is_employee?: boolean;
  employee_id?: number | null;
  is_pastor?: boolean;
  pastor_id?: number | null;
}

export interface MemberLookupResponse {
  data: MemberLookupData;
}

class Members extends CrudApi<{ data: MemberResource }, MembersCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api', '/members');
  }

  async getBirthdays() {
    return this.request<ApiCollection<MemberBirthdayAttributes>>(`/members/birthdays`);
  }

  async getStats(filters: { churchId?: number }) {
    const queryString = this.createQueryStringFromFilters(filters)
    return this.request<MemberStats>(`${this.resourcePath}/statistics?${queryString}`, {
      method: 'GET'
    });
  }

  async getAvailable(churchId?: number | null) {
    const qs = churchId ? `?church_id=${churchId}` : ''
    return this.request<{ data: AvailableMember[] }>(`${this.resourcePath}/available${qs}`)
  }

  async publicRegister(data: CreateData) {
    return this.request<{ data: MemberResource }>(`/public/members/register`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async createVisitor(data: VisitorCreateData) {
    const payload = Object.assign(data, {
      is_visitor: true,
      spiritual_level: "new_believer"
    })

    return this.request<{ data: MemberResource }>(`/members`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async getFollowUps(memberId: string | number): Promise<VisitorFollowUpsCollection> {
    return this.request<VisitorFollowUpsCollection>(`/members/${memberId}/visitor-follow-ups`);
  }

  async createFollowUp(memberId: string | number, data: VisitorFollowUpCreateData): Promise<{ data: VisitorFollowUpResource }> {
    return this.request<{ data: VisitorFollowUpResource }>(`/members/${memberId}/visitor-follow-ups`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async deleteFollowUp(memberId: string | number, followUpId: string | number): Promise<void> {
    return this.request<void>(`/members/${memberId}/visitor-follow-ups/${followUpId}`, {
      method: 'DELETE'
    });
  }

  async lookup(documentNumber: string) {
    return this.request<MemberLookupResponse>(`/members/public/lookup?document_number=${encodeURIComponent(documentNumber)}`);
  }
}

export const MembersApi = new Members();
