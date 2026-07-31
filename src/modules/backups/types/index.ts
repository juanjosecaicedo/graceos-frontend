import { ApiLinks, ApiMeta } from "@/types/Api"

export type BackupStatus = 'pending' | 'completed' | 'failed'
export type BackupType = 'manual' | 'scheduled'

// Laravel devuelve este recurso plano (sin envoltorio JSON:API `attributes`).
export interface BackupItem {
  id: number
  filename: string
  status: BackupStatus
  type: BackupType
  size: number | null
  created_by: number
  completed_at: string | null
  created_at: string
}

export interface BackupsCollection {
  data: BackupItem[]
  links: ApiLinks
  meta: ApiMeta
}

export interface BackupFilters {
  page?: number
  per_page?: number
  [key: string]: unknown
}

export interface BackupCreateResponse {
  message: string
}
