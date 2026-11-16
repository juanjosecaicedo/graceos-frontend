import { CrudApi } from "@/lib/api/CrudApi";
import { ApiCollection } from "@/types/Api";
import {
  CreateSmallGroupData,
  CreateSmallGroupSessionData,
  SmallGroupFilters,
  SmallGroupResource,
  SmallGroupSessionAttributes,
  SmallGroupSessionResource,
  SmallGroupsCollection,
  UpdateSmallGroupData,
} from "../types";

class SmallGroupsApi extends CrudApi<
  { data: SmallGroupResource },
  SmallGroupsCollection,
  SmallGroupFilters,
  CreateSmallGroupData,
  UpdateSmallGroupData
> {
  constructor() {
    super("/api", "/small-groups");
  }

  async approveMember(
    groupId: string | number,
    memberId: string | number
  ): Promise<{ message?: string }> {
    return this.request(`/small-groups/${groupId}/members/${memberId}/approve`, {
      method: "POST",
    });
  }

  async rejectMember(
    groupId: string | number,
    memberId: string | number
  ): Promise<{ message?: string }> {
    return this.request(`/small-groups/${groupId}/members/${memberId}/reject`, {
      method: "POST",
    });
  }

  async getSessions(
    groupId: string | number
  ): Promise<ApiCollection<SmallGroupSessionAttributes>> {
    return this.request(`/small-groups/${groupId}/sessions`, { method: "GET" });
  }

  async createSession(
    groupId: string | number,
    data: CreateSmallGroupSessionData
  ): Promise<{ data: SmallGroupSessionResource; message?: string }> {
    return this.request(`/small-groups/${groupId}/sessions`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }
}

export const smallGroupsApi = new SmallGroupsApi();
