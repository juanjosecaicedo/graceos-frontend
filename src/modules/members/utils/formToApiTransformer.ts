import type { MemberFormValues } from "../validations/memberFormValidation"
import type { CreateData } from "@/modules/members/types/members"

const toStringArray = (value: string | undefined): string[] | undefined => {
  if (!value) return undefined
  const arr = value.split(",").map((s) => s.trim()).filter(Boolean)
  return arr.length > 0 ? arr : undefined
}

const skillsToApiArray = (value: string[] | undefined): string[] | undefined =>
  value && value.length > 0 ? value : undefined

const emptyToUndefined = (value: string | undefined) =>
  value === "" ? undefined : value

export function transformMemberFormToApiFormat(formData: MemberFormValues): CreateData {
  return {
    first_name: formData.personal.firstName,
    last_name: formData.personal.lastName,
    document_type: formData.personal.documentType,
    document_number: emptyToUndefined(formData.personal.documentNumber),
    email: emptyToUndefined(formData.personal.email),
    phone: emptyToUndefined(formData.personal.phone),
    address: emptyToUndefined(formData.personal.address),
    birth_date: emptyToUndefined(formData.personal.birthDate),
    gender: formData.personal.gender,
    marital_status: formData.personal.maritalStatus,
    color: formData.personal.color,
    church_id: formData.personal.churchId,
    membership_date: formData.ministerial.membershipDate || new Date().toISOString().split("T")[0],
    baptized: formData.ministerial.baptized,
    baptism_date: emptyToUndefined(formData.ministerial.baptismDate),
    spiritual_level: formData.ministerial.spiritualLevel === "unassigned" ? null : formData.ministerial.spiritualLevel,
    is_pastor: formData.ministerial.isPastor,
    skills: skillsToApiArray(formData.ministerial.skills),
    availability: toStringArray(formData.ministerial.availability),
    emergency_contact: formData.additional.emergencyContact.name ? formData.additional.emergencyContact : null,
    status: formData.additional.status,
    notes: emptyToUndefined(formData.additional.notes),
  }
}

