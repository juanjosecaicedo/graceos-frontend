import { CrudApi } from "@/lib/api/CrudApi";
import {
  CreateSermonData,
  SermonFilters,
  SermonResource,
  SermonSeriesCollection,
  SermonsCollection,
  UpdateSermonData,
} from "../types";

class SermonsApi extends CrudApi<
  { data: SermonResource },
  SermonsCollection,
  SermonFilters,
  CreateSermonData,
  UpdateSermonData
> {
  constructor() {
    super("/api", "/sermons");
  }

  async getSeries(): Promise<SermonSeriesCollection> {
    return this.request("/sermon-series?per_page=100", { method: "GET" });
  }
}

export const sermonsApi = new SermonsApi();
