export interface ImportEntity {
  key: string
  label: string
  description: string
  formats: string[]
  columns: string[]
}

export interface ImportRowError {
  row: number
  errors: string[]
}

export interface ImportResult {
  total: number
  created: number
  updated: number
  skipped: number
  errors: ImportRowError[]
}
