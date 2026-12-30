import { BaseApi } from "@/lib/api/baseApi";
import type {
  LinkFamilyData,
  MemberActivityFilters,
  MemberActivityResponse,
  MemberSummaryResponse,
} from "@/modules/members/types/profile";

class MemberProfile extends BaseApi {
  constructor() {
    super("/api");
  }

  async getSummary(memberId: string) {
    return this.request<MemberSummaryResponse>(`/members/${memberId}/summary`);
  }

  async getActivity(memberId: string, filters: MemberActivityFilters) {
    return this.request<MemberActivityResponse>(
      `/members/${memberId}/activity?${this.createQueryStringFromFilters(filters)}`,
    );
  }

  async linkFamily(memberId: string, data: LinkFamilyData) {
    return this.request<{ data: unknown; message?: string }>(`/members/${memberId}/family`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }
}

export const MemberProfileApi = new MemberProfile();
