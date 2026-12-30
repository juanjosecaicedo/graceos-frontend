import { toLevelFilter } from "@/modules/spiritual-tracking/utils/levels"
import type { MemberFormValues } from "../validations/memberFormValidation"

export interface MemberApiFormatInput {
  first_name?: string | null
  firstName?: string | null
  last_name?: string | null
  lastName?: string | null
  document_type?: string | null
  documentType?: string | null
  document_number?: string | null
  documentNumber?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  birth_date?: string | null
  birthDate?: string | null
  gender?: string | null
  marital_status?: string | null
  maritalStatus?: string | null
  color?: string | null
  church_id?: number | null
  churchId?: number | null
  membership_date?: string | null
  membershipDate?: string | null
  baptized?: boolean | null
  baptism_date?: string | null
  baptismDate?: string | null
  spiritual_level?: string | null
  spiritualLevel?: string | null
  is_pastor?: boolean | null
  isPastor?: boolean | null
  skills?: string | string[] | null
  availability?: string | string[] | null
  emergency_contact?: string | Record<string, string> | null
  emergencyContact?: string | Record<string, string> | null
  status?: string | null
  notes?: string | null
}

const toTagArray = (value: string | string[] | null | undefined): string[] => {
  if (!value) return []
  if (Array.isArray(value)) return value
  return value.split(",").map((s) => s.trim()).filter(Boolean)
}

const parseContact = (raw: string | Record<string, string> | null | undefined) => {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    return {
      name: raw.name ?? "",
      phone: raw.phone ?? "",
      relationship: raw.relationship ?? "",
    }
  }
  return { name: "", phone: "", relationship: "" }
}

export function transformApiFormatToMemberForm(apiData: MemberApiFormatInput): Partial<MemberFormValues> {
  const arrStr = (v: string | string[] | null | undefined) =>
    !v ? "" : Array.isArray(v) ? v.join(",") : v

  return {
    personal: {
      firstName: apiData.first_name || apiData.firstName || "",
      lastName: apiData.last_name || apiData.lastName || "",
      documentType: (apiData.document_type || apiData.documentType || undefined) as MemberFormValues["personal"]["documentType"],
      documentNumber: apiData.document_number || apiData.documentNumber || "",
      email: apiData.email || "",
      phone: apiData.phone || "",
      address: apiData.address || "",
      birthDate: apiData.birth_date || apiData.birthDate || "",
      gender: (apiData.gender || undefined) as MemberFormValues["personal"]["gender"],
      maritalStatus: (apiData.marital_status || apiData.maritalStatus || undefined) as MemberFormValues["personal"]["maritalStatus"],
      color: apiData.color || "#3B82F6",
      churchId: apiData.church_id ?? apiData.churchId ?? null,
    },
    ministerial: {
      membershipDate: apiData.membership_date || apiData.membershipDate || "",
      baptized: apiData.baptized || false,
      baptismDate: apiData.baptism_date || apiData.baptismDate || "",
      // Sin nivel sigue sin nivel: lo asigna el equipo pastoral, no el formulario.
      spiritualLevel: toLevelFilter(apiData.spiritual_level || apiData.spiritualLevel),
      isPastor: apiData.is_pastor || apiData.isPastor || false,
      skills: toTagArray(apiData.skills),
      availability: arrStr(apiData.availability),
    },
    additional: {
      emergencyContact: parseContact(apiData.emergency_contact || apiData.emergencyContact),
      status: (apiData.status || "active") as MemberFormValues["additional"]["status"],
      notes: apiData.notes || "",
    },
  }
}

