export type {
  UserAttributes,
  UserRole,
  UserResource,
  UsersCollection,
  Filters,
  CreateUserData,
  UpdateUserData,
  UserChurch,
  ChurchResource,
} from "@/types/users"

export interface Role {
  id: string
  type: string
  attributes: {
    name: string
  }
}

export interface PaginatedResponse<T> {
  data: T[]
  page: number
  per_page: number
  total: number
}
