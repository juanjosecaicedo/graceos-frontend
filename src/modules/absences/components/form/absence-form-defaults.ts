import type { MemberLookupData } from "@/modules/members/api-client/members"
import type { AbsenceResource } from "../../types"
import type { AbsenceFormData } from "../../validations"

export type Beneficiary = "employee" | "pastor"

interface DefaultsInput {
  initialData?: AbsenceResource
  isPublic: boolean
  member?: MemberLookupData
  defaultAbsentableType?: Beneficiary
  defaultAbsentableId?: number
  defaultChurchId?: number
}

export function memberAbsentableId(member: MemberLookupData, type: Beneficiary): number {
  return type === "pastor"
    ? Number(member.pastor_id || member.id)
    : Number(member.employee_id || member.id)
}

function resolveType({ initialData, isPublic, member, defaultAbsentableType }: DefaultsInput): Beneficiary {
  if (initialData) {
    return initialData.attributes.absentable_type.toLowerCase().includes("employee") ? "employee" : "pastor"
  }
  if (isPublic && member) {
    if (member.is_pastor && !member.is_employee) return "pastor"
    if (member.is_employee && !member.is_pastor) return "employee"
  }
  return defaultAbsentableType || "employee"
}

export function buildAbsenceDefaults(input: DefaultsInput): AbsenceFormData {
  const { initialData, isPublic, member, defaultAbsentableId, defaultChurchId } = input
  const a = initialData?.attributes
  const type = resolveType(input)

  const absentableId = a?.absentable_id
    ? a.absentable_id
    : isPublic && member
      ? memberAbsentableId(member, type)
      : defaultAbsentableId || 0

  const churchId = a?.church_id || (isPublic && member?.church_id ? Number(member.church_id) : defaultChurchId || 0)

  return {
    church_id: churchId,
    absentable_type: type,
    absentable_id: absentableId,
    category: a?.category || "vacation",
    type: a?.type || "vacation",
    start_date: a?.start_date || "",
    end_date: a?.end_date || "",
    days_count: a?.days_count ? Number(a.days_count) : 1,
    is_paid: a?.is_paid ?? true,
    reason: a?.reason || "",
    entity_name: a?.entity_name || "",
    notes: a?.notes || "",
    certificate: null,
  }
}

