import { CrudApi } from "@/lib/api/CrudApi";
import { ChurchResource, ChurchesCollection, ChurchesFromField, ChurchesFromFieldPaginated, ChurchMetasResponse, ChurchResponsiblesApiResponse, ChurchResponsiblesFilters, ChurchResponsiblesResponse, Filters, CreateData, UpdateData, ChurchTreeResponse } from "../types";

class Church extends CrudApi<{ data: ChurchResource }, ChurchesCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super("/api/", "churches");
  }

  async getTree(params: { district_id?: string | number; status?: string } = {}): Promise<ChurchTreeResponse> {
    const qs = new URLSearchParams();
    if (params.district_id && params.district_id !== "all") qs.set("district_id", String(params.district_id));
    if (params.status && params.status !== "all") qs.set("status", params.status);
    const query = qs.toString();
    return this.request<ChurchTreeResponse>(`${this.resourcePath}/tree${query ? `?${query}` : ""}`);
  }

  async getChurchesFromField(): Promise<ChurchesFromField> {
    return this.request(`${this.resourcePath}/field`);
  }

  async getChurchesFromFieldPaginated(params: { page?: number; perPage?: number; search?: string; type?: string; district_id?: string | number } = {}): Promise<ChurchesFromFieldPaginated> {
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.perPage) qs.set("per_page", String(params.perPage));
    if (params.search) qs.set("search", params.search);
    if (params.type && params.type !== "all") qs.set("type", params.type);
    if (params.district_id && params.district_id !== "all" && params.district_id !== "none") qs.set("district_id", String(params.district_id));
    const query = qs.toString();
    return this.request(`${this.resourcePath}/field${query ? `?${query}` : ""}`);
  }

  async getPublicChurches(): Promise<ChurchesFromField> {
    return this.request("public/churches");
  }

  async getPublicChurchesPaginated(params: { page?: number; perPage?: number; search?: string } = {}): Promise<ChurchesFromFieldPaginated> {
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.perPage) qs.set("per_page", String(params.perPage));
    if (params.search) qs.set("search", params.search);
    const query = qs.toString();
    return this.request(`public/churches${query ? `?${query}` : ""}`);
  }

  async getMetas(id: number | string): Promise<ChurchMetasResponse> {
    return this.request<ChurchMetasResponse>(`${this.resourcePath}/${id}/meta`);
  }

  async saveMetas(id: number | string, metas: Record<string, string>): Promise<ChurchMetasResponse> {
    return this.request<ChurchMetasResponse>(`${this.resourcePath}/${id}/meta`, { method: "POST", body: JSON.stringify({ metas }) });
  }

  async deleteMeta(id: number | string, key: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`${this.resourcePath}/${id}/meta/${encodeURIComponent(key)}`, { method: "DELETE" });
  }

  async getResponsibles(filters: ChurchResponsiblesFilters = {}): Promise<ChurchResponsiblesResponse> {
    const qs = new URLSearchParams();
    if (filters.perPage) qs.set("perPage", String(filters.perPage));
    if (filters.page) qs.set("page", String(filters.page));
    if (filters.church_id) qs.set("church_id", String(filters.church_id));
    if (filters.type && filters.type !== "all") qs.set("type", filters.type);
    if (filters.status && filters.status !== "all") qs.set("status", filters.status);
    if (filters.search) qs.set("search", filters.search);
    const query = qs.toString();
    const response = await this.request<ChurchResponsiblesApiResponse>(`${this.resourcePath}/responsibles${query ? `?${query}` : ""}`);

    return {
      data: (response.data ?? []).map((item) => {
        const attr = item.attributes;
        const fullName = attr.full_name?.trim() || [attr.first_name, attr.last_name].filter(Boolean).join(" ").trim() || "-";
        const churchName = attr.church?.data?.name?.trim() || attr.churches?.trim() || "-";
        return {
          id: item.id, fullName, churches: churchName, firstName: attr.first_name || "", lastName: attr.last_name || "",
          phone: attr.phone || "", email: attr.email || "", color: attr.color || "", avatarUrl: attr.avatar_url ?? null, status: attr.status || "inactive",
          churchName, churchAddress: attr.church?.data?.address?.trim() || "", churchEmail: attr.church?.data?.email?.trim() || "",
        };
      }),
      meta: response.meta,
    };
  }
}

export const ChurchApi = new Church();
