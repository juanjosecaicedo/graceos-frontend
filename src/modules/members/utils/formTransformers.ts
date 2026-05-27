import type { MemberFormValues } from "../validations/memberFormValidation"
import type { CreateData } from "@/modules/members/types/members"

function stringToArray(value: string | undefined): string[] | undefined {
  if (!value || value.trim() === "") return undefined
  return value.split(/[,\n]/).map(s => s.trim()).filter(Boolean)
}

function arrayToString(value: string[] | string | null | undefined): string {
  if (!value) return ""
  if (Array.isArray(value)) return value.join(", ")
  return value
}

function parseEmergencyContact(contact: { name: string; phone: string; relationship: string }): Record<string, string> {
  const result: Record<string, string> = { name: contact.name }
  if (contact.phone) result.phone = contact.phone
  if (contact.relationship) result.relationship = contact.relationship
  return result
}

function emergencyContactToObject(value: string | Record<string, string> | null | undefined): { name: string; phone: string; relationship: string } {
  if (!value) return { name: "", phone: "", relationship: "" }
  if (typeof value === "object") {
    return {
      name: value.name || "",
      phone: value.phone || "",
      relationship: value.relationship || "",
    }
  }
  try {
    const parsed = JSON.parse(value)
    return {
      name: parsed.name || "",
      phone: parsed.phone || "",
      relationship: parsed.relationship || "",
    }
  } catch {
    return { name: value, phone: "", relationship: "" }
  }
}

export function transformMemberFormToApiFormat(formData: MemberFormValues): CreateData {
  const emptyToUndefined = (value: string | undefined) => {
    return value === "" ? undefined : value
  }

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

    membership_date: emptyToUndefined(formData.ministerial.membershipDate),
    baptized: formData.ministerial.baptized,
    baptism_date: emptyToUndefined(formData.ministerial.baptismDate),
    spiritual_level: formData.ministerial.spiritualLevel,
    is_pastor: formData.ministerial.isPastor,
    skills: stringToArray(formData.ministerial.skills),
    availability: stringToArray(formData.ministerial.availability),

    is_employee: formData.employment.isEmployee,
    employee_id: formData.employment.isEmployee ? emptyToUndefined(formData.employment.employeeId) : undefined,
    position: formData.employment.isEmployee ? emptyToUndefined(formData.employment.position) : undefined,
    department: formData.employment.isEmployee ? emptyToUndefined(formData.employment.department) : undefined,
    hire_date: formData.employment.isEmployee ? emptyToUndefined(formData.employment.hireDate) : undefined,
    salary: formData.employment.isEmployee ? emptyToUndefined(formData.employment.salary) : undefined,
    employment_status: formData.employment.isEmployee ? formData.employment.employmentStatus : undefined,

    emergency_contact: parseEmergencyContact(formData.additional.emergencyContact),
    status: formData.additional.status,
    notes: emptyToUndefined(formData.additional.notes),
  }
}

export function transformApiFormatToMemberForm(apiData: Record<string, any>): Partial<MemberFormValues> {
  return {
    personal: {
      firstName: apiData.first_name || "",
      lastName: apiData.last_name || "",
      documentType: apiData.document_type,
      documentNumber: apiData.document_number || "",
      email: apiData.email || "",
      phone: apiData.phone || "",
      address: apiData.address || "",
      birthDate: apiData.birth_date || "",
      gender: apiData.gender,
      maritalStatus: apiData.marital_status,
      color: apiData.color || "#3B82F6",
      churchId: apiData.church_id || null,
    },
    ministerial: {
      membershipDate: apiData.membership_date || "",
      baptized: apiData.baptized || false,
      baptismDate: apiData.baptism_date || "",
      spiritualLevel: apiData.spiritual_level || "new_believer",
      isPastor: apiData.is_pastor || false,
      skills: arrayToString(apiData.skills),
      availability: arrayToString(apiData.availability),
    },
    employment: {
      isEmployee: apiData.is_employee || false,
      employeeId: apiData.employee_id || "",
      position: apiData.position || "",
      department: apiData.department || "",
      hireDate: apiData.hire_date || "",
      salary: apiData.salary || "",
      employmentStatus: apiData.employment_status,
    },
    additional: {
      emergencyContact: emergencyContactToObject(apiData.emergency_contact),
      status: apiData.status || "active",
      notes: apiData.notes || "",
    },
  }
}
