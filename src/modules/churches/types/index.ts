/**
 * Additional types for Churches module
 *
 * Export any custom types, interfaces, or type utilities here
 */

export interface Church {
  id: number
  parentChurchId: number | null,
  parentChurch: {
    name: string
    type: string
    color: string
  } | null
  name: string
  type: string
  address: string
  city: string
  state: string
  phone: string
  email: string
  foundationDate: string
  status: string
  responsibleId: number
  responsible: string
  assistantId: number
  assistant: string
  notes: string
  createdAt: string
  updatedAt: string
}

export interface Statistics {
  activeCells: number
  activeChurches: number
  inDevelopment: number
  totalCells: number
  totalChurches: number
  totalMembers: number
}