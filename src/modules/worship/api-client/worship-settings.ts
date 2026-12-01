import { BaseApi } from "@/lib/api/baseApi";
import {
  AvailableWorshipTeam,
  SaveWorshipPositionPayload,
  StoreWorshipOrganizerPayload,
  WorshipOrganizerResource,
  WorshipPositionResource,
  WorshipTeamResource,
  WorshipUnavailabilityResource,
} from "../types";

export class WorshipSettingsApi extends BaseApi {
  constructor() {
    super("/api/worship/");
  }

  getTeams(church_id: number) {
    return this.request<{ data: WorshipTeamResource[] }>(`teams?church_id=${church_id}`);
  }

  getAvailableTeams(church_id: number) {
    return this.request<{ data: AvailableWorshipTeam[] }>(
      `teams/available?church_id=${church_id}`,
    );
  }

  addTeam(church_id: number, team_id: number) {
    return this.request<{ data: WorshipTeamResource }>("teams", {
      method: "POST",
      body: JSON.stringify({ church_id, team_id }),
    });
  }

  removeTeam(id: string | number) {
    return this.request<{ message: string }>(`teams/${id}`, { method: "DELETE" });
  }

  getPositions(church_id: number) {
    return this.request<{ data: WorshipPositionResource[] }>(
      `positions?church_id=${church_id}`,
    );
  }

  createPosition(payload: SaveWorshipPositionPayload) {
    return this.request<{ data: WorshipPositionResource }>("positions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  updatePosition(id: string | number, payload: Partial<SaveWorshipPositionPayload>) {
    return this.request<{ data: WorshipPositionResource }>(`positions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  }

  deletePosition(id: string | number) {
    return this.request<{ message: string }>(`positions/${id}`, { method: "DELETE" });
  }

  getOrganizers(church_id: number) {
    return this.request<{ data: WorshipOrganizerResource[] }>(
      `organizers?church_id=${church_id}`,
    );
  }

  addOrganizer(payload: StoreWorshipOrganizerPayload) {
    return this.request<{ data: WorshipOrganizerResource }>("organizers", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  removeOrganizer(id: string | number) {
    return this.request<{ message: string }>(`organizers/${id}`, { method: "DELETE" });
  }

  getUnavailabilities(church_id: number, from: string, to: string) {
    const qs = this.createQueryStringFromFilters({ church_id, from, to });
    return this.request<{ data: WorshipUnavailabilityResource[] }>(
      `unavailabilities?${qs}`,
    );
  }
}

export const worshipSettingsApi = new WorshipSettingsApi();
