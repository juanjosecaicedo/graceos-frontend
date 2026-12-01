import { CrudApi } from "@/lib/api/CrudApi";
import {
  CampaignResource,
  CampaignsCollection,
  CampaignFilters,
  CreateCampaignData,
  UpdateCampaignData,
  DonationCategoriesCollection,
} from "../types/campaigns";
import { BaseApi } from "@/lib/api/baseApi";

class Campaigns extends CrudApi<
  { data: CampaignResource },
  CampaignsCollection,
  CampaignFilters,
  CreateCampaignData,
  UpdateCampaignData
> {
  constructor() {
    super("/api", "/finances/donations/campaigns");
  }
}

class DonationCategories extends BaseApi {
  constructor() {
    super("/api");
  }

  async index(filters: { perPage?: number; search?: string } = {}): Promise<DonationCategoriesCollection> {
    const queryString = this.createQueryStringFromFilters(filters);
    return this.request<DonationCategoriesCollection>(
      `/finances/donations/categories${queryString ? `?${queryString}` : ""}`,
      { method: "GET" }
    );
  }
}

export const CampaignsApi = new Campaigns();
export const DonationCategoriesApi = new DonationCategories();
