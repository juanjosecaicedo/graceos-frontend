import type { MemberFormValues } from "../validations/memberFormValidation"
import type { CreateData } from "@/modules/members/types/members"

const toStringArray = (value: string | undefined): string[] | undefined => {
  if (!value) return undefined
  const arr = value.split(',').map(s => s.trim()).filter(Boolean)
  return arr.length > 0 ? arr : undefined
}

const skillsToApiArray = (value: string[] | undefined): string[] | undefined =>
  value && value.length > 0 ? value : undefined

export function transformMemberFormToApiFormat(formData: MemberFormValues): CreateData {
  const emptyToUndefined = (value: string | undefined) =>
    value === "" ? undefined : value

  return {
    // Personal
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

    // Ministerial
    membership_date: formData.ministerial.membershipDate || new Date().toISOString().split("T")[0],
    baptized: formData.ministerial.baptized,
    baptism_date: emptyToUndefined(formData.ministerial.baptismDate),
    spiritual_level: formData.ministerial.spiritualLevel,
    is_pastor: formData.ministerial.isPastor,
    skills: skillsToApiArray(formData.ministerial.skills),
    availability: toStringArray(formData.ministerial.availability),

    // Employment
    is_employee: formData.employment.isEmployee,
    employee_id: formData.employment.isEmployee ? emptyToUndefined(formData.employment.employeeId) : undefined,
    position: formData.employment.isEmployee ? emptyToUndefined(formData.employment.position) : undefined,
    department: formData.employment.isEmployee ? emptyToUndefined(formData.employment.department) : undefined,
    hire_date: formData.employment.isEmployee ? emptyToUndefined(formData.employment.hireDate) : undefined,
    salary: formData.employment.isEmployee && formData.employment.salary
      ? parseFloat(formData.employment.salary)
      : undefined,
    employment_status: formData.employment.isEmployee ? formData.employment.employmentStatus : undefined,

    // Additional
    emergency_contact: formData.additional.emergencyContact,
    status: formData.additional.status,
    notes: emptyToUndefined(formData.additional.notes),
  }
}

interface MemberApiFormatInput {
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
  is_employee?: boolean | null
  isEmployee?: boolean | null
  employee_id?: string | null
  employeeId?: string | null
  position?: string | null
  department?: string | null
  hire_date?: string | null
  hireDate?: string | null
  salary?: number | string | null
  employment_status?: string | null
  employmentStatus?: string | null
  emergency_contact?: string | Record<string, string> | null
  emergencyContact?: string | Record<string, string> | null
  status?: string | null
  notes?: string | null
}

export function transformApiFormatToMemberForm(apiData: MemberApiFormatInput): Partial<MemberFormValues> {
  const arrayToString = (value: string | string[] | null | undefined): string => {
    if (!value) return ""
    if (Array.isArray(value)) return value.join(',')
    return value
  }

  const toTagArray = (value: string | string[] | null | undefined): string[] => {
    if (!value) return []
    if (Array.isArray(value)) return value
    return value.split(',').map(s => s.trim()).filter(Boolean)
  }

  const emergencyContact = apiData.emergency_contact || apiData.emergencyContact
  const parsedEmergencyContact: MemberFormValues["additional"]["emergencyContact"] =
    emergencyContact && typeof emergencyContact === 'object' && !Array.isArray(emergencyContact)
      ? {
        name: emergencyContact.name ?? "",
        phone: emergencyContact.phone ?? "",
        relationship: emergencyContact.relationship ?? "",
      }
      : { name: "", phone: "", relationship: "" }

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
      spiritualLevel: (apiData.spiritual_level || apiData.spiritualLevel || "new_believer") as MemberFormValues["ministerial"]["spiritualLevel"],
      isPastor: apiData.is_pastor || apiData.isPastor || false,
      skills: toTagArray(apiData.skills),
      availability: arrayToString(apiData.availability),
    },
    employment: {
      isEmployee: apiData.is_employee || apiData.isEmployee || false,
      employeeId: apiData.employee_id || apiData.employeeId || "",
      position: apiData.position || "",
      department: apiData.department || "",
      hireDate: apiData.hire_date || apiData.hireDate || "",
      salary: apiData.salary != null ? String(apiData.salary) : "",
      employmentStatus: (apiData.employment_status || apiData.employmentStatus || undefined) as MemberFormValues["employment"]["employmentStatus"],
    },
    additional: {
      emergencyContact: parsedEmergencyContact,
      status: (apiData.status || "active") as MemberFormValues["additional"]["status"],
      notes: apiData.notes || "",
    },
  }
}
