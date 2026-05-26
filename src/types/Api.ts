export interface ApiResource<T> {
  id: string
  type: string
  attributes: T
}

export interface PaginationLink {
  url: string | null
  label: string
  page: number | null
  active: boolean
}

export interface ApiLinks {
  first: string | null
  last: string | null
  prev: string | null
  next: string | null
}

export interface ApiMeta {
  current_page: number
  from: number | null
  last_page: number
  per_page: number
  to: number | null
  total: number
  path: string
  links: PaginationLink[]
  [key: string]: unknown
}

export interface ApiCollection<T> {
  data: ApiResource<T>[]
  links: ApiLinks
  meta: ApiMeta & {
    active_users: number
    inactive_users: number
    roles: number
    roles_assign: number
  }
}

export interface ApiError {
  message: string
  code?: string
  details?: any
}

export interface BaseFilters {
  search?: string
  page?: number
  perPage?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface BaseRootResponse {
  total: number
  page: number
  perPage: number
}