export interface Church {
  id: number
  name: string
  email: string,
  address: string
  city: string
  state: string
}

export interface BirthdayMember {
  id: number
  firstName: string
  lastName: string
  email: string
  color: string
  birthDate: string
  age: number
}

export interface ChurchBirthdayGroup {
  church: Church
  members: BirthdayMember[]
}