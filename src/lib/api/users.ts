import type { Filters, Root, User, CreateData, UpdateData } from '@/types/users'
import {CrudApi} from "@/lib/api/CrudApi";

class Users extends CrudApi<User, Root, Filters, CreateData, UpdateData> {
  constructor(baseUrl: string) {
    super(baseUrl, '/users')
  }

  // Solo métodos específicos de usuarios
  async statistics() {
    return await this.request('/users/statistics', { method: 'GET' })
  }
}


export const userApi = new Users('/api')