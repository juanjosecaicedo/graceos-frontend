import { CrudApi } from "@/lib/api/CrudApi";
import { NewsResource, NewsCollection, NewsFilters, NewsCreateData, NewsUpdateData } from "../types";

class NewsApi extends CrudApi<
  { data: NewsResource },
  NewsCollection,
  NewsFilters,
  NewsCreateData,
  NewsUpdateData
> {
  constructor() {
    super("/api", "/news");
  }

  async publish(id: string | number): Promise<{ data: NewsResource }> {
    return await this.request(`${this.resourcePath}/${id}/publish`, { method: "POST" });
  }

  async unpublish(id: string | number): Promise<{ data: NewsResource }> {
    return await this.request(`${this.resourcePath}/${id}/unpublish`, { method: "POST" });
  }

  async archive(id: string | number): Promise<{ data: NewsResource }> {
    return await this.request(`${this.resourcePath}/${id}/archive`, { method: "POST" });
  }
}

export const newsApi = new NewsApi();
