export class ApiRequestError extends Error {
  code?: string
  details?: any
  status?: number

  constructor(message: string, opts?: { code?: string; details?: any; status?: number }) {
    super(message)
    this.name = 'ApiRequestError'
    this.code = opts?.code
    this.details = opts?.details
    this.status = opts?.status
  }
}

export abstract class BaseApi {
  protected baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  public async request<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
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

      const contentType = response.headers.get('content-type') || ''
      const isJson = contentType.includes('application/json')

      let parsedBody: any = undefined
      if (response.status !== 204) {
        if (isJson) {
          try {
            parsedBody = await response.json()
          } catch {
            try {
              const text = await response.text()
              parsedBody = { message: text }
            } catch {
              parsedBody = undefined
            }
          }
        } else {
          try {
            const text = await response.text()
            parsedBody = { message: text }
          } catch {
            parsedBody = undefined
          }
        }
      }

      if (!response.ok) {
        const message = (parsedBody && (parsedBody.error || parsedBody.message)) || response.statusText || `HTTP ${response.status}`
        throw new ApiRequestError(message, {
          status: response.status,
          details: parsedBody,
        })
      }

      return (parsedBody ?? ({} as T)) as T
    } catch (error) {
      if (error instanceof ApiRequestError) throw error
      const message = error instanceof Error ? error.message : 'Unknown error'
      throw new ApiRequestError(message)
    }
  }

  /**
   * Constructs a query string from an object containing filters, excluding any fields with undefined, null, or 'all' values.
   *
   * @param {T} filters - An object with key-value pairs representing filters to be converted into a query string.
   * @return {string} A URL-encoded query string representing the valid filters.
   */
  createQueryStringFromFilters<T extends Record<string, any>>(filters: T): string {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== 'all') {
        params.set(key, value.toString())
      }
    })

    return params.toString()
  }
}

