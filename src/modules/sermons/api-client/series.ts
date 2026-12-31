import { CrudApi } from "@/lib/api/CrudApi";
import type { CreateSeriesData, SeriesCollection, SeriesFilters, SeriesResource, UpdateSeriesData } from "../types/series";

class SeriesApi extends CrudApi<
  { data: SeriesResource },
  SeriesCollection,
  SeriesFilters,
  CreateSeriesData,
  UpdateSeriesData
> {
  constructor() {
    super("/api", "/sermon-series");
  }
}

export const seriesApi = new SeriesApi();
