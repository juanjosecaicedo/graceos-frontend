import { CrudApi } from "@/lib/api/CrudApi";
import { MemberBirthdayAttributes } from "@/modules/members/types";
import { MemberResource, MembersCollection, Filters, CreateData, UpdateData } from "@/modules/members/types/members";
import { MemberStats } from "@/modules/members/types/stats";
import { ApiCollection } from "@/types/Api";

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

  async publicRegister(data: CreateData) {
    return this.request<{ data: MemberResource }>(`/public/members/register`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }
}

export const MembersApi = new Members();
