import {CrudApi} from "@/lib/api/CrudApi";
import {ChurchBirthdayGroup} from "@/modules/members/types";

class Members extends CrudApi<any, any, any, any, any> {
  constructor() {
    super('/api', '/members');
  }

  async getBirthdaysByDate(date: string) {
    const params = this.createQueryStringFromFilters({dates: date});
    const queryString = params ? `?${params}` : ''
    return this.request<ChurchBirthdayGroup[]>(`/members/birthdays/${queryString}`);
  }
}

export const MembersApi = new Members();