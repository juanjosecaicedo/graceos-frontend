import { BaseApi } from "@/lib/api/baseApi";
import {
  TestimoniesCollection,
  TestimonyFilters,
  TestimonyModerateAction,
  TestimonyResource,
} from "../types";

class TestimoniesApi extends BaseApi {
  constructor() {
    super("/api");
  }

  async index(filters: TestimonyFilters = {}): Promise<TestimoniesCollection> {
    const qs = this.createQueryStringFromFilters(filters);
    return this.request(`/testimonies${qs ? `?${qs}` : ""}`, { method: "GET" });
  }

  async moderate(id: string | number, action: TestimonyModerateAction): Promise<{ data: TestimonyResource }> {
    return this.request(`/testimonies/${id}/moderate`, { method: "POST", body: JSON.stringify({ action }) });
  }

  async delete(id: string | number): Promise<void> {
    return this.request(`/testimonies/${id}`, { method: "DELETE" });
  }
}

export const testimoniesApi = new TestimoniesApi();
