export interface InventoryItem {
  id: string
  name: string
  description: string
  code: string
  category: string
  subcategory: string
  condition: "nuevo" | "bueno" | "regular" | "malo" | "fuera_servicio"
  location: string
  acquisitionValue: number
  acquisitionDate: string
  responsible: string
  responsibleId: number
  quantity: number
  total: number
  notes?: string
  churchId?: number
  createdAt: string
  updatedAt: string
  _isOptimistic?: boolean // Para updates optimistas
}

export interface Member {
  id: number
  firstName: string
  lastName: string
  email: string
  color: string
}

export interface Statistics {
  goodConditionCount: number
  needsAttentionCount: number
  totalAssets: number
  totalValue: number
}

export interface InventoryFilters {
  category?: string
  location?: string
  condition?: string
  search?: string
  page?: number
  perPage?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginatedInventoryResponse {
  data: InventoryItem[]
  page: number
  perPage: number
  total: number
  totalPages: number
}

export interface CreateInventoryData {
  name: string
  description?: string
  code: string
  category: string
  condition: InventoryItem['condition']
  location: string
  acquisitionValue: number
  acquisitionDate: string
  responsibleId?: number
  churchId?: number
  quantity: number
  notes?: string
}

export interface UpdateInventoryData extends Partial<CreateInventoryData> {
  id: string
}
