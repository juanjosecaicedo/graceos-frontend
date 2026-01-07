import type { MemberFormValues } from "../validations/memberFormValidation"
import type { MemberFormData } from "@/lib/validations"

/**
 * Transforma los datos del formulario por steps al formato plano que espera la API
 */
export function transformMemberFormToApiFormat(formData: MemberFormValues): MemberFormData {
  // Helper function to convert empty strings to undefined
  const emptyToUndefined = (value: string | undefined) => {
    return value === "" ? undefined : value
  }

  return {
    // Personal info
    firstName: formData.personal.firstName,
    lastName: formData.personal.lastName,
    documentType: formData.personal.documentType,
    documentNumber: emptyToUndefined(formData.personal.documentNumber),
    email: emptyToUndefined(formData.personal.email),
    phone: emptyToUndefined(formData.personal.phone),
    address: emptyToUndefined(formData.personal.address),
    birthDate: emptyToUndefined(formData.personal.birthDate),
    gender: formData.personal.gender,
    maritalStatus: formData.personal.maritalStatus,
    color: formData.personal.color,
    churchId: formData.personal.churchId,

    // Ministerial info
    membershipDate: emptyToUndefined(formData.ministerial.membershipDate),
    baptized: formData.ministerial.baptized,
    baptismDate: emptyToUndefined(formData.ministerial.baptismDate),
    spiritualLevel: formData.ministerial.spiritualLevel,
    isPastor: formData.ministerial.isPastor,
    skills: emptyToUndefined(formData.ministerial.skills),
    availability: emptyToUndefined(formData.ministerial.availability),

    // Employment info - only include if isEmployee is true
    isEmployee: formData.employment.isEmployee,
    employeeId: formData.employment.isEmployee ? emptyToUndefined(formData.employment.employeeId) : undefined,
    position: formData.employment.isEmployee ? emptyToUndefined(formData.employment.position) : undefined,
    department: formData.employment.isEmployee ? emptyToUndefined(formData.employment.department) : undefined,
    hireDate: formData.employment.isEmployee ? emptyToUndefined(formData.employment.hireDate) : undefined,
    salary: formData.employment.isEmployee ? emptyToUndefined(formData.employment.salary) : undefined,
    employmentStatus: formData.employment.isEmployee ? formData.employment.employmentStatus : undefined,

    // Additional info
    emergencyContact: formData.additional.emergencyContact,
    status: formData.additional.status,
    notes: emptyToUndefined(formData.additional.notes),
  }
}

/**
 * Transforma los datos de la API al formato del formulario por steps
 * Maneja tanto camelCase como snake_case de la API
 */
export function transformApiFormatToMemberForm(apiData: any): Partial<MemberFormValues> {
  return {
    personal: {
      firstName: apiData.firstName || apiData.first_name || "",
      lastName: apiData.lastName || apiData.last_name || "",
      documentType: apiData.documentType || apiData.document_type,
      documentNumber: apiData.documentNumber || apiData.document_number || "",
      email: apiData.email || "",
      phone: apiData.phone || "",
      address: apiData.address || "",
      birthDate: apiData.birthDate || apiData.birth_date || "",
      gender: apiData.gender,
      maritalStatus: apiData.maritalStatus || apiData.marital_status,
      color: apiData.color || "#3B82F6",
      churchId: apiData.churchId || apiData.church_id || null,
    },
    ministerial: {
      membershipDate: apiData.membershipDate || apiData.membership_date || "",
      baptized: apiData.baptized || false,
      baptismDate: apiData.baptismDate || apiData.baptism_date || "",
      spiritualLevel: apiData.spiritualLevel || apiData.spiritual_level || "new_believer",
      isPastor: apiData.isPastor || apiData.is_pastor || false,
      skills: apiData.skills || "",
      availability: apiData.availability || "",
    },
    employment: {
      isEmployee: apiData.isEmployee || apiData.is_employee || false,
      employeeId: apiData.employeeId || apiData.employee_id || "",
      position: apiData.position || "",
      department: apiData.department || "",
      hireDate: apiData.hireDate || apiData.hire_date || "",
      salary: apiData.salary || "",
      employmentStatus: apiData.employmentStatus || apiData.employment_status,
    },
    additional: {
      emergencyContact: apiData.emergencyContact || apiData.emergency_contact || "",
      status: apiData.status || "activo",
      notes: apiData.notes || "",
    },
  }
}
