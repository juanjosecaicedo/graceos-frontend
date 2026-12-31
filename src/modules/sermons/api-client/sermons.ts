import { CrudApi } from "@/lib/api/CrudApi";
import type { CreateSermonData, SermonFilters, SermonResource, SermonsCollection, UpdateSermonData } from "../types";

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
}

export const sermonsApi = new SermonsApi();
