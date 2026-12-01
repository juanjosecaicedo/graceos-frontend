export type AbsenceCategory = "vacation" | "illness" | "other"

export type AbsenceType =
  | "vacation"
  | "medical_disability"
  | "medical_appointment"
  | "care_leave"
  | "paternity_leave"
  | "maternity_leave"
  | "family_illness"
  | "bereavement"
  | "unpaid_leave"
  | "personal"

export type AbsenceStatus = "requested" | "approved" | "rejected" | "cancelled"

export const ABSENCE_CATEGORY_LABELS: Record<AbsenceCategory, string> = {
  vacation: "absences.categories.vacation",
  illness: "absences.categories.illness",
  other: "absences.categories.other",
}

export const ABSENCE_TYPE_LABELS: Record<AbsenceType, string> = {
  vacation: "absences.types.vacation",
  medical_disability: "absences.types.medical_disability",
  medical_appointment: "absences.types.medical_appointment",
  care_leave: "absences.types.care_leave",
  paternity_leave: "absences.types.paternity_leave",
  maternity_leave: "absences.types.maternity_leave",
  family_illness: "absences.types.family_illness",
  bereavement: "absences.types.bereavement",
  unpaid_leave: "absences.types.unpaid_leave",
  personal: "absences.types.personal",
}

export const ABSENCE_STATUS_LABELS: Record<AbsenceStatus, string> = {
  requested: "absences.statuses.requested",
  approved: "absences.statuses.approved",
  rejected: "absences.statuses.rejected",
  cancelled: "absences.statuses.cancelled",
}

export const CATEGORY_TYPES: Record<AbsenceCategory, AbsenceType[]> = {
  vacation: ["vacation"],
  illness: ["medical_disability", "medical_appointment", "care_leave"],
  other: [
    "paternity_leave",
    "maternity_leave",
    "family_illness",
    "bereavement",
    "unpaid_leave",
    "personal",
  ],
}

