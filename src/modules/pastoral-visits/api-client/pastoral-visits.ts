import { CrudApi } from "@/lib/api/CrudApi";
import {
  CompletePastoralVisitData,
  CreatePastoralVisitData,
  PastoralVisitFilters,
  PastoralVisitResource,
  PastoralVisitsCollection,
} from "../types";

class PastoralVisitsApi extends CrudApi<
  { data: PastoralVisitResource },
  PastoralVisitsCollection,
  PastoralVisitFilters,
  CreatePastoralVisitData,
  Partial<CreatePastoralVisitData>
> {
  constructor() {
    super("/api", "/pastoral-visits");
  }

  async complete(id: string | number, data: CompletePastoralVisitData): Promise<{ data: PastoralVisitResource }> {
    return this.request(`/pastoral-visits/${id}/complete`, { method: "POST", body: JSON.stringify(data) });
  }
}

export const pastoralVisitsApi = new PastoralVisitsApi();
