// API client utilities for making HTTP requests

export interface ApiResponse<T = any> {
  data?: T;
  message?: string
  error?: string
  details?: any
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  perPage: number
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`)
      }

      return data
    } catch (error) {
      console.error('API request failed:', error)
      throw error
    }
  }

  // Generic CRUD operations
  async get<T>(endpoint: string, params?: Record<string, string>): Promise<ApiResponse<T>> {
    const searchParams = params ? `?${new URLSearchParams(params).toString()}` : ''
    return this.request<T>(`${endpoint}${searchParams}`)
  }

  async post<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async put<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
    })
  }

  // Members API
  members = {
    getAll: (params?: { page?: number; perPage?: number; search?: string; status?: string }) => {
      const searchParams: Record<string, string> = {}
      if (params?.page) searchParams.page = params.page.toString()
      if (params?.perPage) searchParams.perPage = params.perPage.toString()
      if (params?.search) searchParams.search = params.search
      if (params?.status) searchParams.status = params.status

      return this.get<PaginatedResponse<any>>('/members', searchParams)
    },

    getById: (id: number | string) => this.get<any>(`/members/${id}`),

    create: (data: any) => this.post<any>('/members', data),

    update: (id: number, data: any) => this.put<any>(`/members/${id}`, data),

    delete: (id: number | string) => this.delete<any>(`/members/${id}`),
  }

  // Teams API
  teams = {
    getAll: (params?: { page?: number; perPage?: number; search?: string; category?: string }) => {
      const searchParams: Record<string, string> = {}
      if (params?.page) searchParams.page = params.page.toString()
      if (params?.perPage) searchParams.perPage = params.perPage.toString()
      if (params?.search) searchParams.search = params.search
      if (params?.category) searchParams.category = params.category

      return this.get<PaginatedResponse<any>>('/teams', searchParams)
    },

    getById: (id: number) => this.get<any>(`/teams/${id}`),

    create: (data: any) => this.post<any>('/teams', data),

    update: (id: number, data: any) => this.put<any>(`/teams/${id}`, data),

    delete: (id: number) => this.delete<any>(`/teams/${id}`),
  }

  fields = {
    members: (params: Record<string, string>) => {
      return this.get<any>(`/members/field`, params)
    },
    churches: () => {
      return this.get<any>('/churches/field')
    }
  }
}

export const apiClient = new ApiClient()
