export interface Root {
  data: File[]
  total: number
  page: number
  perPage: number
}

export interface File {
  id: number
  name: string
  type: string
  size: number
  fileExtension: string
  updatedAt: string
  createdAt: string
}