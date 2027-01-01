import { CrudApi } from "@/lib/api/CrudApi";
import type { CollectionData, CollectionFilters, CollectionResource, CollectionsPage, CollectionStats } from "../types";
import type { MovementData, MovementsPage } from "../types/inventory";
import type { ActivityFilters, ActivityPage } from "../types/money";

type Envelope = { data: CollectionResource };

class EventCollectionsApi extends CrudApi<Envelope, CollectionsPage, CollectionFilters, CollectionData, CollectionData> {
  constructor() {
    super("/api", "/event-collections");
  }

  getStatistics(id: string) {
    return this.request<CollectionStats>(`${this.resourcePath}/${id}/stats`);
  }

  getActivity(id: string, filters: ActivityFilters) {
    return this.request<ActivityPage>(`${this.resourcePath}/${id}/activity?${this.createQueryStringFromFilters(filters)}`);
  }

  getMovements(id: string, page: number) {
    return this.request<MovementsPage>(`${this.resourcePath}/${id}/stock-movements?per_page=8&page=${page}`);
  }

  addMovement(id: string, data: MovementData) {
    return this.request(`${this.resourcePath}/${id}/stock-movements`, { method: "POST", body: JSON.stringify(data) });
  }

  close(id: string) {
    return this.request<Envelope>(`${this.resourcePath}/${id}/close`, { method: "POST" });
  }

  reopen(id: string) {
    return this.request<Envelope>(`${this.resourcePath}/${id}/reopen`, { method: "POST" });
  }
}

export const eventCollectionsApi = new EventCollectionsApi();
