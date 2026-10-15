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

export type ApiMeta<T = Record<string, unknown>> = {
  current_page: number
  from: number | null
  last_page: number
  per_page: number
  to: number | null
  total: number
  path: string
  links: PaginationLink[]
} & T

export interface ApiCollection<T, M = Record<string, unknown>> {
  data: ApiResource<T>[]
  links: ApiLinks
  meta: ApiMeta<M>
}

export interface ApiError {
  message: string
  code?: string
  details?: unknown
}

export interface BaseFilters {
  search?: string
  page?: number
  perPage?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  [key: string]: unknown
}

export interface BaseRootResponse {
  total: number
  page: number
  perPage: number
}