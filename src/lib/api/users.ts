import {BaseApi} from "@/lib/api/baseApi";
import {Filters, Root, Daum, CreateData, UpdateData} from "@/types/users";

class Users extends BaseApi {
  async all(filters: Filters) {
    const params = this.createQueryStringFromFilters(filters);
    return await this.request<Root>(`/users/?${params}`, {method: 'GET'})
  }

  async get(id: number | string) {
    return await this.request<Daum>(`/users/${id}`, {method: 'GET'})
  }

  async create(data: CreateData) {
    return await this.request<Daum>('/users', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async update(data: UpdateData) {
    return await this.request<Daum>('/users', {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  async statistics() {
  }
}


export const userApi = new Users('/api')