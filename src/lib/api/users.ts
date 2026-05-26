import type { Filters, UsersCollection, UserResource, CreateUserData, UpdateUserData } from '@/types/users'
import { BaseApi } from '@/lib/api/baseApi'

class UsersApi extends BaseApi {
  constructor() {
    super('/api')
  }

  index(filters?: Filters): Promise<UsersCollection> {
    const params = new URLSearchParams()
    if (filters?.page) params.set('page', String(filters.page))
    if (filters?.per_page) params.set('per_page', String(filters.per_page))
    if (filters?.search) params.set('search', filters.search)
    if (filters?.is_active && filters?.is_active !== 'all') params.set('is_active', filters.is_active)

    const qs = params.toString()
    return this.request<UsersCollection>(`/users${qs ? `?${qs}` : ''}`)
  }

  get(id: string | number): Promise<UserResource> {
    return this.request<UserResource>(`/users/${id}`)
  }

  create(data: CreateUserData): Promise<UserResource> {
    return this.request<UserResource>('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  update(id: string | number, data: Omit<UpdateUserData, 'id'>): Promise<UserResource> {
    return this.request<UserResource>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  delete(id: string | number): Promise<void> {
    return this.request<void>(`/users/${id}`, { method: 'DELETE' })
  }
}

export const userApi = new UsersApi()
