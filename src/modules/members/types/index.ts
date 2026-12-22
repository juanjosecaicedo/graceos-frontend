export interface MemberBirthdayAttributes {
  first_name: string
  last_name: string
  full_name: string
  email: string
  phone: string
  birth_date: string
  years_old: number
  is_today: boolean
  birthday_diff: string
  status: string
  color: string
  avatar_url?: string | null
  days_until?: number
  age_turning?: number
}
