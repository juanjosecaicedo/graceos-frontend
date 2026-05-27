export interface Church {
  id: number
  name: string
  email: string
  address: string
  city: string
  state: string
}

export interface BirthdayMember {
  id: number
  first_name: string
  last_name: string
  email: string
  color: string
  birth_date: string
  age: number
}

export interface ChurchBirthdayGroup {
  church: Church
  members: BirthdayMember[]
}
