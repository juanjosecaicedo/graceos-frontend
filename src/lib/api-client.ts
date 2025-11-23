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

// Tipo para respuestas paginadas - el servidor devuelve directamente este formato
export interface PaginatedApiResponse<T> {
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

      // Safely determine how to parse the body
      const contentType = response.headers.get('content-type') || ''
      const isJson = contentType.includes('application/json')

      // Handle 204 No Content or empty bodies gracefully
      let parsedBody: any = undefined
      if (response.status !== 204) {
        if (isJson) {
          try {
            parsedBody = await response.json()
          } catch (e) {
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
          (parsedBody && (parsedBody.error || parsedBody.message)) ||
          response.statusText ||
          `HTTP error! status: ${response.status}`

        const error = new Error(errorMessage)
          // Attach details for debugging without breaking consumers
          ; (error as any).details = {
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
    getAll: (params?: {
      page?: number;
      perPage?: number;
      search?: string;
      status?: string
    }): Promise<PaginatedApiResponse<any>> => {
      const searchParams: Record<string, string> = {}
      if (params?.page) searchParams.page = params.page.toString()
      if (params?.perPage) searchParams.perPage = params.perPage.toString()
      if (params?.search) searchParams.search = params.search
      if (params?.status) searchParams.status = params.status

      return this.paginatedRequest<any>('/members', searchParams)
    },

    getById: (id: number | string) => this.get<any>(`/members/${id}`),

    create: (data: any) => this.post<any>('/members', data),

    update: (id: number, data: any) => this.put<any>(`/members/${id}`, data),

    delete: (id: number | string) => this.delete<any>(`/members/${id}`),
  }

  // Teams API
  teams = {
    getAll: (params?: {
      page?: number;
      perPage?: number;
      search?: string;
      category?: string
    }): Promise<PaginatedApiResponse<any>> => {
      const searchParams: Record<string, string> = {}
      if (params?.page) searchParams.page = params.page.toString()
      if (params?.perPage) searchParams.perPage = params.perPage.toString()
      if (params?.search) searchParams.search = params.search
      if (params?.category) searchParams.category = params.category

      return this.paginatedRequest<any>('/teams', searchParams)
    },

    getById: (id: number) => this.get<any>(`/teams/${id}`),

    create: (data: any) => this.post<any>('/teams', data),

    update: (id: number, data: any) => this.put<any>(`/teams/${id}`, data),

    delete: (id: number) => this.delete<any>(`/teams/${id}`),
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
    }): Promise<PaginatedApiResponse<any>> => {
      const searchParams: Record<string, string> = {}
      if (params?.page) searchParams.page = params.page.toString()
      if (params?.perPage) searchParams.perPage = params.perPage.toString()
      if (params?.search) searchParams.search = params.search
      if (params?.level) searchParams.level = params.level
      if (params?.status) searchParams.status = params.status
      if (params?.churchId) searchParams.churchId = params.churchId.toString()
      return this.paginatedRequest<any>('/courses', searchParams)
    },

    getById: (id: number) => this.get<any>(`/courses/${id}`),

    create: (data: any) => this.post<any>('/courses', data),
    update: (id: number, data: any) => this.put<any>(`/courses/${id}`, data),
    delete: (id: number | string) => this.delete<any>(`/courses/${id}`),

    addLesson: (courseId: number, data: any) => this.post<any>(`/courses/${courseId}/lessons`, data),
    updateLesson: (courseId: number, lessonId: number, data: any) => this.put<any>(`/courses/${courseId}/lessons/${lessonId}`, data),
    getEnrollments: (courseId: number) => this.get<any>(`/courses/${courseId}/enrollments`),
    enroll: (courseId: number, memberId: number) => this.post<any>(`/courses/${courseId}/enrollments`, { memberId }),
    deleteEnrollment: (courseId: number, enrollmentId: number) => this.delete<any>(`/courses/${courseId}/enrollments/${enrollmentId}`),
    getProgress: (courseId: number, memberId: number) => this.get<any>(`/courses/${courseId}/progress`, { memberId: String(memberId) }),
    updateProgress: (courseId: number, payload: { enrollmentId: number; lessonId: number; completed: boolean }) =>
      this.post<any>(`/courses/${courseId}/progress`, payload),
  }

  // Services API
  services = {
    getAll: (params?: {
      page?: number;
      perPage?: number;
      search?: string,
      day?: string
    }): Promise<PaginatedApiResponse<any>> => {
      const searchParams: Record<string, string> = {}
      if (params?.page) searchParams.page = params.page.toString()
      if (params?.perPage) searchParams.perPage = params.perPage.toString()
      if (params?.search) searchParams.search = params.search
      if (params?.day) searchParams.day = params.day

      return this.paginatedRequest<any>('/services', searchParams)
    },

    create: (data: any) => this.post<any>('/services', data),
    update: (id: number, data: any) => this.put<any>(`/services/${id}`, data),
    delete: (id: number | string) => this.delete<any>(`/services/${id}`),
  }

  fields = {
    members: (params: Record<string, string>) => {
      return this.get<any>(`/members/field`, params)
    },
    churches: () => {
      return this.get<any>('/churches/field')
    }
  }

  dashboard = {
    getStatistics: () => {
      return this.get<any>('/statistics')
    },

    getRecentActivities: () => {
      return this.get<any>(`/audit-logs`, {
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
    }): Promise<PaginatedApiResponse<any>> => {
      const searchParams: Record<string, string> = {}
      if (params?.page) searchParams.page = String(params.page)
      if (params?.perPage) searchParams.perPage = String(params.perPage)
      if (params?.search) searchParams.search = params.search
      if (params?.type) searchParams.type = params.type
      if (params?.category) searchParams.category = params.category
      return this.paginatedRequest<any>('/resources', searchParams)
    },
    getById: (id: number | string) => this.get<any>(`/resources/${id}`),
    create: (data: any) => this.post<any>('/resources', data),
    update: (id: number | string, data: any) => this.put<any>(`/resources/${id}`, data),
    delete: (id: number | string) => this.delete<any>(`/resources/${id}`),
  }
}

export const apiClient = new ApiClient()