import { ApiResource } from "@/types/Api"
import type { ContractAttributes, ChurchRef } from "@/modules/contracts/types"
import type { ChurchHistoryAttributes } from "./church-histories"

export * from "./church-histories"
export * from "./dto"
export * from "@/modules/contracts/types"

export type PastoralRole =
  | "senior_pastor"
  | "associate_pastor"
  | "assistant_pastor"
  | "youth_pastor"
  | "worship_pastor"
  | "children_pastor"
  | "executive_pastor"
  | "missions_pastor"

export type PastorStatus = "active" | "inactive" | "retired" | "suspended" | "on_leave"

export const PASTORAL_ROLES: PastoralRole[] = [
  "senior_pastor",
  "associate_pastor",
  "assistant_pastor",
  "youth_pastor",
  "worship_pastor",
  "children_pastor",
  "executive_pastor",
  "missions_pastor",
]

export const PASTORAL_ROLE_LABELS: Record<PastoralRole, string> = {
  senior_pastor: "pastors.roles.senior_pastor",
  associate_pastor: "pastors.roles.associate_pastor",
  assistant_pastor: "pastors.roles.assistant_pastor",
  youth_pastor: "pastors.roles.youth_pastor",
  worship_pastor: "pastors.roles.worship_pastor",
  children_pastor: "pastors.roles.children_pastor",
  executive_pastor: "pastors.roles.executive_pastor",
  missions_pastor: "pastors.roles.missions_pastor",
}

export const PASTOR_STATUSES: PastorStatus[] = ["active", "inactive", "retired", "suspended", "on_leave"]

export const PASTOR_STATUS_LABELS: Record<PastorStatus, string> = {
  active: "pastors.statuses.active",
  inactive: "pastors.statuses.inactive",
  retired: "pastors.statuses.retired",
  suspended: "pastors.statuses.suspended",
  on_leave: "pastors.statuses.on_leave",
}

export interface MemberRef {
  data: {
    id: number
    first_name: string
    last_name: string
    full_name?: string
    email: string | null
    phone: string | null
    address?: string | null
    city?: string | null
    color?: string
    avatar_url?: string | null
  }
}

export interface PastorAttributes {
  member_id: number
  pastoral_role: PastoralRole
  status: PastorStatus
  ordination_date: string | null
  ordination_church: string | null
  credential_number: string | null
  credential_expiry_date: string | null
  bio: string | null
  notes: string | null
  church_id: number | null
  member: MemberRef | null
  church: ChurchRef | null
  active_contract: { data: ApiResource<ContractAttributes> } | null
  contracts?: ApiResource<ContractAttributes>[]
  church_histories?: ApiResource<ChurchHistoryAttributes>[]
  created_at: string
  updated_at: string
}
