export * from "./users"
export * from "./roles"
export * from "./members"
export * from "./events"
export * from "./finances"
export * from "./teams"
export * from "./volunteers"
export * from "./attendance"

/* Objeto schema consolidado para drizzle() */
import { users, roles, members, events, finances, teams, volunteers, attendance, volunteerOpportunities } from "."

export const schema = {
  users,
  roles,
  members,
  events,
  finances,
  teams,
  volunteers,
  volunteerOpportunities,
  attendance,
}
