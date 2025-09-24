export interface Root {
  data: Daum[]
  total: number
  page: number
  perPage: number
}

export interface Daum {
  id: number
  userId?: number
  user?: User
  action: string
  entity: string
  entityId: string
  description: string
  metadata: Metadata
  ip: string
  userAgent: string
  success: boolean
  createdAt: string
}

export interface User {
  email: string
  fullName: string
}

export interface Metadata {
  payload: any
}