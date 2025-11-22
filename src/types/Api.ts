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