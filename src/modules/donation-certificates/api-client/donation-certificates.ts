import { BaseApi } from "@/lib/api/baseApi";
import {
  DonationCertificateFilters,
  DonationCertificateResource,
  DonationCertificatesCollection,
  GenerateDonationCertificateData,
} from "../types";

class DonationCertificatesApi extends BaseApi {
  constructor() {
    super("/api");
  }

  async index(
    filters: DonationCertificateFilters = {}
  ): Promise<DonationCertificatesCollection> {
    const qs = this.createQueryStringFromFilters(filters);
    return this.request<DonationCertificatesCollection>(
      `/donation-certificates${qs ? `?${qs}` : ""}`,
      { method: "GET" }
    );
  }

  async generate(
    data: GenerateDonationCertificateData
  ): Promise<{ data: DonationCertificateResource; message?: string }> {
    return this.request<{ data: DonationCertificateResource; message?: string }>(
      "/donation-certificates/generate",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  }
}

export const donationCertificatesApi = new DonationCertificatesApi();
