import { CrudApi } from "@/lib/api/CrudApi"
import type { Filters, UsersCollection, UserResource, CreateUserData, UpdateUserData } from "@/modules/users/types"

class UsersApi extends CrudApi<UserResource, UsersCollection, Filters, CreateUserData, UpdateUserData> {
  constructor() {
    super('/api', '/users')
  }

  override async get(id: string | number): Promise<UserResource> {
    const res = await this.request<{ data: UserResource } | UserResource>(`${this.resourcePath}/${id}`)
    return (res as { data: UserResource }).data ?? (res as UserResource)
  }

  override async index(filters?: Filters): Promise<UsersCollection> {
    const params = new URLSearchParams()
    if (filters?.page) params.set('page', String(filters.page))
    if (filters?.per_page) params.set('per_page', String(filters.per_page))
    if (filters?.search) params.set('search', filters.search)
    if (filters?.is_active && filters?.is_active !== 'all') params.set('is_active', filters.is_active)
    if (filters?.role_id && filters?.role_id !== 'all') params.set('role_id', filters.role_id)
    if (filters?.roles) {
      if (Array.isArray(filters.roles)) {
        filters.roles.forEach((r) => params.append('roles[]', r))
      } else if (typeof filters.roles === 'string' && filters.roles !== 'all') {
        params.append('roles[]', filters.roles)
      }
    }

    const qs = params.toString()
    return this.request<UsersCollection>(`${this.resourcePath}${qs ? `?${qs}` : ''}`)
  }
}

export const userApi = new UsersApi()
