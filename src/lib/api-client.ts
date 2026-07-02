// API client utilities for making HTTP requests

export interface ApiResponse<T = unknown> {
  data?: T;
  message?: string
  error?: string
  details?: unknown
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  perPage: number
}

// Tipo para respuestas paginadas - el servidor devuelve directamente este formato
export interface PaginatedApiResponse<T> {
  data: T[]
  total: number
  page: number
  perPage: number
}

interface ErrorWithDetails extends Error {
  details?: {
    status: number
    url: string
    body: unknown
  }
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

      // Safely determine how to parse the body
      const contentType = response.headers.get('content-type') || ''
      const isJson = contentType.includes('application/json')

      // Handle 204 No Content or empty bodies gracefully
      let parsedBody: Record<string, unknown> | undefined = undefined
      if (response.status !== 204) {
        if (isJson) {
          try {
            parsedBody = await response.json()
          } catch {
            // If declared as JSON but not parseable, treat as text
            try {
              const text = await response.text()
              parsedBody = { message: text }
            } catch {
              parsedBody = undefined
            }
          }
        } else {
          // Non-JSON response
          try {
            const text = await response.text()
            parsedBody = { message: text }
          } catch {
            parsedBody = undefined
          }
        }
      }

      if (!response.ok) {
        const errorMessage =
          (parsedBody && ((parsedBody.error as string) || (parsedBody.message as string))) ||
          response.statusText ||
          `HTTP error! status: ${response.status}`

        const error: ErrorWithDetails = new Error(errorMessage)
          // Attach details for debugging without breaking consumers
        error.details = {
          status: response.status,
          url,
          body: parsedBody,
        }
        throw error
      }

      // Successful response
      // If parsedBody is undefined (e.g., 204), return an empty object
      return (parsedBody ?? {}) as ApiResponse<T>
    } catch (error) {
      console.error('API request failed:', error)
      throw error
    }
  }

  // Método específico para requests paginados que maneja la respuesta directa del servidor
  private async paginatedRequest<T>(
    endpoint: string,
    params?: Record<string, string>
  ): Promise<PaginatedApiResponse<T>> {
    const searchParams = params && Object.keys(params).length > 0
      ? `?${new URLSearchParams(params).toString()}`
      : ''

    const url = `${endpoint}${searchParams}`

    try {
      const response = await fetch(`${this.baseUrl}${url}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      // Si el servidor devuelve directamente un PaginatedResponse
      if (data && typeof data === 'object' && 'data' in data && 'total' in data) {
        return data as PaginatedApiResponse<T>
      }

      // Si el servidor devuelve un ApiResponse que contiene un PaginatedResponse
      if (data && data.data && typeof data.data === 'object' && 'data' in data.data) {
        return data.data as PaginatedApiResponse<T>
      }

      // Fallback si la estructura es diferente
      return {
        data: Array.isArray(data) ? data : (data?.data || []),
        total: data?.total || 0,
        page: data?.page || 1,
        perPage: data?.perPage || 10
      } as PaginatedApiResponse<T>

    } catch (error) {
      console.error('Paginated API request failed:', error)
      throw error
    }
  }

  // Generic CRUD operations
  async get<T>(endpoint: string, params?: Record<string, string>): Promise<ApiResponse<T>> {
    const searchParams = params ? `?${new URLSearchParams(params).toString()}` : ''
    return this.request<T>(`${endpoint}${searchParams}`)
  }

  async post<T>(endpoint: string, data: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async put<T>(endpoint: string, data: unknown): Promise<ApiResponse<T>> {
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
    getAll: (params?: {
      page?: number;
      perPage?: number;
      search?: string;
      status?: string
    }): Promise<PaginatedApiResponse<unknown>> => {
      const searchParams: Record<string, string> = {}
      if (params?.page) searchParams.page = params.page.toString()
      if (params?.perPage) searchParams.perPage = params.perPage.toString()
      if (params?.search) searchParams.search = params.search
      if (params?.status) searchParams.status = params.status

      return this.paginatedRequest<unknown>('/members', searchParams)
    },

    getById: (id: number | string) => this.get<unknown>(`/members/${id}`),

    create: (data: unknown) => this.post<unknown>('/members', data),

    update: (id: number, data: unknown) => this.put<unknown>(`/members/${id}`, data),

    delete: (id: number | string) => this.delete<unknown>(`/members/${id}`),
  }

  // Teams API
  teams = {
    getAll: (params?: {
      page?: number;
      perPage?: number;
      search?: string;
      category?: string
    }): Promise<PaginatedApiResponse<unknown>> => {
      const searchParams: Record<string, string> = {}
      if (params?.page) searchParams.page = params.page.toString()
      if (params?.perPage) searchParams.perPage = params.perPage.toString()
      if (params?.search) searchParams.search = params.search
      if (params?.category) searchParams.category = params.category

      return this.paginatedRequest<unknown>('/teams', searchParams)
    },

    getById: (id: number) => this.get<unknown>(`/teams/${id}`),

    create: (data: unknown) => this.post<unknown>('/teams', data),

    update: (id: number, data: unknown) => this.put<unknown>(`/teams/${id}`, data),

    delete: (id: number) => this.delete<unknown>(`/teams/${id}`),
  }

  // Courses API
  courses = {
    getAll: (params?: {
      page?: number;
      perPage?: number;
      search?: string;
      level?: string;
      status?: string;
      churchId?: number;
    }): Promise<PaginatedApiResponse<unknown>> => {
      const searchParams: Record<string, string> = {}
      if (params?.page) searchParams.page = params.page.toString()
      if (params?.perPage) searchParams.perPage = params.perPage.toString()
      if (params?.search) searchParams.search = params.search
      if (params?.level) searchParams.level = params.level
      if (params?.status) searchParams.status = params.status
      if (params?.churchId) searchParams.churchId = params.churchId.toString()
      return this.paginatedRequest<unknown>('/courses', searchParams)
    },

    getById: (id: number) => this.get<unknown>(`/courses/${id}`),

    create: (data: unknown) => this.post<unknown>('/courses', data),
    update: (id: number, data: unknown) => this.put<unknown>(`/courses/${id}`, data),
    delete: (id: number | string) => this.delete<unknown>(`/courses/${id}`),

    addLesson: (courseId: number, data: unknown) => this.post<unknown>(`/courses/${courseId}/lessons`, data),
    updateLesson: (courseId: number, lessonId: number, data: unknown) => this.put<unknown>(`/courses/${courseId}/lessons/${lessonId}`, data),
    getEnrollments: (courseId: number) => this.get<unknown>(`/courses/${courseId}/enrollments`),
    enroll: (courseId: number, memberId: number) => this.post<unknown>(`/courses/${courseId}/enrollments`, { memberId }),
    deleteEnrollment: (courseId: number, enrollmentId: number) => this.delete<unknown>(`/courses/${courseId}/enrollments/${enrollmentId}`),
    getProgress: (courseId: number, memberId: number) => this.get<unknown>(`/courses/${courseId}/progress`, { memberId: String(memberId) }),
    updateProgress: (courseId: number, payload: { enrollmentId: number; lessonId: number; completed: boolean }) =>
      this.post<unknown>(`/courses/${courseId}/progress`, payload),
  }

  // Services API
  services = {
    getAll: (params?: {
      page?: number;
      perPage?: number;
      search?: string,
      day?: string
    }): Promise<PaginatedApiResponse<unknown>> => {
      const searchParams: Record<string, string> = {}
      if (params?.page) searchParams.page = params.page.toString()
      if (params?.perPage) searchParams.perPage = params.perPage.toString()
      if (params?.search) searchParams.search = params.search
      if (params?.day) searchParams.day = params.day

      return this.paginatedRequest<unknown>('/services', searchParams)
    },

    create: (data: unknown) => this.post<unknown>('/services', data),
    update: (id: number, data: unknown) => this.put<unknown>(`/services/${id}`, data),
    delete: (id: number | string) => this.delete<unknown>(`/services/${id}`),
  }

  fields = {
    members: (params: Record<string, string>) => {
      return this.get<unknown>(`/members/field`, params)
    },
    churches: () => {
      return this.get<unknown>('/churches/field')
    }
  }

  dashboard = {
    getStatistics: () => {
      return this.get<unknown>('/statistics')
    },

    getRecentActivities: () => {
      return this.get<unknown>(`/audit-logs`, {
        perPage: "5",
      })
    }
  }

  // Resources API
  resources = {
    getAll: (params?: {
      page?: number;
      perPage?: number;
      search?: string;
      type?: 'document' | 'video' | 'audio' | 'image';
      category?: string;
    }): Promise<PaginatedApiResponse<unknown>> => {
      const searchParams: Record<string, string> = {}
      if (params?.page) searchParams.page = String(params.page)
      if (params?.perPage) searchParams.perPage = String(params.perPage)
      if (params?.search) searchParams.search = params.search
      if (params?.type) searchParams.type = params.type
      if (params?.category) searchParams.category = params.category
      return this.paginatedRequest<unknown>('/resources', searchParams)
    },
    getById: (id: number | string) => this.get<unknown>(`/resources/${id}`),
    create: (data: unknown) => this.post<unknown>('/resources', data),
    update: (id: number | string, data: unknown) => this.put<unknown>(`/resources/${id}`, data),
    delete: (id: number | string) => this.delete<unknown>(`/resources/${id}`),
  }
}

export const apiClient = new ApiClient()