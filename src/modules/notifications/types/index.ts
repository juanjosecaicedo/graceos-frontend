export interface NotificationData {
  id: string
  title: string
  message: string
  priority: string | null
  sender_id: string | null
  group_id: string | null
  read_at: string | null
  type: string
  source_id: string | null
  notifiable_type: string
  created_at: string
  data?: Record<string, unknown>
}

export interface RecipientOption {
  value: string
  label: string
  count?: number
  color?: string
}

export interface RecipientOptions {
  general: RecipientOption[]
  teams: RecipientOption[]
}

export interface NotificationStats {
  total: number
  unread: number
  readRate: number
}

export interface NotificationsResult {
  notifications: NotificationData[]
  totalPages: number
  stats: NotificationStats
}

export interface CreateNotificationData {
  title: string
  message: string
  type: string
  priority: string
  recipients: string
  sendNow?: boolean
}

export interface UpdateNotificationData extends Partial<CreateNotificationData> {
  id: string
}
