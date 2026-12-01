import { BaseApi } from "@/lib/api/baseApi";

export interface SiigoCustomerImport {
  identification: string;
  name: string[];
  type: string;
  person_type: string;
  id_type: string;
  address?: string;
  email?: string;
  phones?: string[];
}

export interface SiigoCustomerRow {
  identification: string;
  name: string | string[];
  type: string;
  person_type: string;
  commercial_name?: string;
  address?: {
    address?: string;
    city?: { city_name?: string; state_name?: string; country_name?: string };
  };
  phones?: { number?: string }[];
  contacts?: { email?: string }[];
}

class SiigoCustomersApi extends BaseApi {
  constructor() {
    super('/api/siigo');
  }

  async getCustomers(page = 1, pageSize = 20, identification?: string) {
    let url = `/customers?page=${page}&pageSize=${pageSize}`;
    if (identification) url += `&identification=${identification}`;
    return this.request<{ results: SiigoCustomerRow[], total: number }>(url);
  }

  async getIdentifications() {
    return this.request<Record<string, unknown>[]>('/metadata?type=id-types');
  }

  async createCustomer(data: Record<string, unknown>) {
    return this.request<Record<string, unknown>>('/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const siigoCustomersApi = new SiigoCustomersApi();
