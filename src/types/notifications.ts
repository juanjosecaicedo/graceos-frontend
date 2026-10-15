export const RECIPIENT_SEGMENT_TYPES = [
  "districts",
  "district_coordinators",
  "members",
  "churches",
  "teams",
  "team_leaders",
  "church_leaders",
  "group_leaders",
  "shepherds",
] as const

export type RecipientSegmentType = typeof RECIPIENT_SEGMENT_TYPES[number]

export interface RecipientSegment {
  type: RecipientSegmentType
  ids: number[]
}

export type NotificationRecipientMode = "all" | "local_church" | "custom"

export interface NotificationRecipients {
  mode: NotificationRecipientMode
  segments?: RecipientSegment[]
}
