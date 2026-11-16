import { CrudApi } from "@/lib/api/CrudApi";
import { MemberBirthdayAttributes } from "@/modules/members/types";
import {
  AvailableMember,
  CreateData,
  Filters,
  MemberLookupData,
  MemberLookupResponse,
  MemberResource,
  MembersCollection,
  UpdateData,
  VisitorCreateData,
  VisitorFollowUpCreateData,
  VisitorFollowUpResource,
  VisitorFollowUpsCollection,
} from "@/modules/members/types/members";
import { MemberStats } from "@/modules/members/types/stats";
import { MemberFamilyAndPreferencesResponse } from "@/modules/members/types/family";
import { ApiCollection } from "@/types/Api";

export type { MemberLookupData, MemberLookupResponse };

class Members extends CrudApi<{ data: MemberResource }, MembersCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super("/api", "/members");
  }

  async getBirthdays(churchId?: number | string) {
    const qs = churchId ? `?church_id=${encodeURIComponent(String(churchId))}` : "";
    return this.request<ApiCollection<MemberBirthdayAttributes>>(`/members/birthdays${qs}`);
  }

  async getStats(filters: { churchId?: number }) {
    const queryString = this.createQueryStringFromFilters(filters);
    return this.request<MemberStats>(`${this.resourcePath}/statistics?${queryString}`, { method: "GET" });
  }

  async getAvailable(churchId?: number | null) {
    const qs = churchId ? `?church_id=${churchId}` : "";
    return this.request<{ data: AvailableMember[] }>(`${this.resourcePath}/available${qs}`);
  }

  async publicRegister(data: CreateData) {
    return this.request<{ data: MemberResource }>(`/public/members/register`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async createVisitor(data: VisitorCreateData) {
    const payload = { ...data, is_visitor: true, spiritual_level: "new_believer" };
    return this.request<{ data: MemberResource }>(`/members`, { method: "POST", body: JSON.stringify(payload) });
  }

  async convertToMember(memberId: string | number) {
    return this.request<{ data: MemberResource; message?: string }>(`/members/${memberId}/convert-to-member`, {
      method: "POST",
    });
  }

  async getFollowUps(memberId: string | number): Promise<VisitorFollowUpsCollection> {
    return this.request<VisitorFollowUpsCollection>(`/members/${memberId}/visitor-follow-ups`);
  }

  async createFollowUp(memberId: string | number, data: VisitorFollowUpCreateData) {
    return this.request<{ data: VisitorFollowUpResource }>(`/members/${memberId}/visitor-follow-ups`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateFollowUp(memberId: string | number, followUpId: string | number, data: Partial<VisitorFollowUpCreateData>) {
    return this.request<{ data: VisitorFollowUpResource }>(`/members/${memberId}/visitor-follow-ups/${followUpId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteFollowUp(memberId: string | number, followUpId: string | number): Promise<void> {
    return this.request<void>(`/members/${memberId}/visitor-follow-ups/${followUpId}`, { method: "DELETE" });
  }

  async lookup(documentNumber: string) {
    return this.request<MemberLookupResponse>(`/members/public/lookup?document_number=${encodeURIComponent(documentNumber)}`);
  }

  async regenerateCard(memberId: string | number) {
    return this.request<{ data: unknown; message?: string }>(`/members/${memberId}/card/regenerate`, {
      method: "POST",
    });
  }

  async getFamilyAndPreferences(memberId: string | number) {
    return this.request<MemberFamilyAndPreferencesResponse>(`/members/${memberId}/family`, {
      method: "GET",
    });
  }
}

export const MembersApi = new Members();
