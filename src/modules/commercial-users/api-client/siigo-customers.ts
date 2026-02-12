import { BaseApi } from "@/lib/api/baseApi";

export interface SiigoCustomerImport {
  identification: string;
  name: string[];
  type: string;
  person_type: string;
  id_type: string;
  address?: string;
  email?: string;
  phones?: any[];
}

class SiigoCustomersApi extends BaseApi {
  constructor() {
    super('/api/siigo');
  }

  async getCustomers(page = 1, pageSize = 20, identification?: string) {
    let url = `/customers?page=${page}&pageSize=${pageSize}`;
    if (identification) url += `&identification=${identification}`;
    return this.request<{ results: any[], total: number }>(url);
  }

  async getIdentifications() {
    return this.request<any[]>('/metadata?type=id-types');
  }

  async createCustomer(data: any) {
    return this.request<any>('/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const siigoCustomersApi = new SiigoCustomersApi();
