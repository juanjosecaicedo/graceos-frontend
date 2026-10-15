import { ChurchAttributes } from "@/modules/churches/types";
import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface MemberAttributes {
  first_name: string
  last_name: string
  full_name: string
  document_type: string | null
  document_number: string | null
  email: string | null
  phone: string | null
  address: string | null
  birth_date: string | null
  gender: string | null
  marital_status: string | null
  membership_date: string
  baptized: boolean
  baptism_date: string | null
  is_pastor: boolean
  spiritual_level: string
  is_employee: boolean
  employee_id: string | null
  position: string | null
  department: string | null
  hire_date: string | null
  salary: string | null
  employment_status: string | null
  skills: string[] | string | null
  availability: string[] | string | null
  emergency_contact: string | Record<string, string> | null
  status: string
  notes: string | null
  color: string
  church_id: number | null
  church: {
    data: Pick<ChurchAttributes, 'name' | 'address' | 'email'>
  }
  is_visitor: boolean
  created_at: string
  updated_at: string
}

export interface MembersMeta {
  total_members: number
  active_members: number
  inactive_members: number
  total_employees: number
  new_believers: number
}

export type MemberResource = ApiResource<MemberAttributes>
export type MembersCollection = ApiCollection<MemberAttributes, MembersMeta>

export type DocumentTypes = "national_id" | "passport" | "foreign_id" | "identity_card" | "other"

export interface Filters extends BaseFilters {
  status?: string
  spiritual_level?: string
  employee?: string
  church_id?: number
  is_visitor?: boolean
  is_pastor?: boolean
}

export interface CreateData {
  first_name: string
  last_name: string
  membership_date: string
  document_type?: string
  document_number?: string
  email?: string
  phone?: string
  address?: string
  birth_date?: string
  gender?: string
  marital_status?: string
  made_decision?: boolean
  decision_date?: string
  baptized?: boolean
  baptism_date?: string
  is_pastor?: boolean
  spiritual_level?: string
  is_employee?: boolean
  employee_id?: string
  position?: string
  department?: string
  hire_date?: string
  salary?: string | number
  employment_status?: string
  skills?: string | string[]
  availability?: string | string[]
  emergency_contact?: string | Record<string, string>
  status?: string
  notes?: string
  color?: string
  church_id?: number | null
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number
}

export interface AvailableMember {
  id: string
  first_name: string
  last_name: string
  email: string | null
  color?: string
}

export type VisitorCreateData = Pick<MemberAttributes, 'first_name' | 'last_name' | 'email' | 'phone' | 'address' | 'birth_date' | 'gender' | 'marital_status' | 'membership_date' | 'document_type' | 'document_number' | 'church_id'>

export type FollowUpMethod = 'phone_call' | 'whatsapp' | 'visit' | 'email' | 'in_person'
export type FollowUpOutcome = 'no_answer' | 'interested' | 'not_interested' | 'will_return' | 'converted'

export interface VisitorFollowUpAttributes {
  member_id: number
  followed_by: number
  followup_date: string
  method: FollowUpMethod
  outcome: FollowUpOutcome
  notes: string | null
  next_followup_date: string | null
  created_at: string
  updated_at: string
}

export interface VisitorFollowUpCreateData {
  followed_by: number
  followup_date: string
  method: FollowUpMethod
  outcome: FollowUpOutcome
  notes?: string
  next_followup_date?: string
}

export interface VisitorFollowUpUpdateData extends Partial<VisitorFollowUpCreateData> {
  id: string | number
}

export type VisitorFollowUpResource = ApiResource<VisitorFollowUpAttributes>
export type VisitorFollowUpsCollection = ApiCollection<VisitorFollowUpAttributes>