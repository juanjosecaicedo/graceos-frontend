export * from "./users"
export * from "./roles"
export * from "./members"
export * from "./events"
export * from "./finances"
export * from "./teams"
export * from "./volunteers"
export * from "./attendance"
export * from "./churches"

/* Objeto schema consolidado para drizzle() */
import {
  users,
  roles,
  members,
  memberTeamHistory,
  memberMinistries,
  events,
  finances,
  teams,
  volunteers,
  volunteerOpportunities,
  attendance,
  churches,
  churchResponsibles,
} from "./index"

export const schema = {
  users,
  roles,
  members,
  memberTeamHistory,
  memberMinistries,
  events,
  finances,
  teams,
  volunteers,
  volunteerOpportunities,
  attendance,
  churches,
  churchResponsibles,
}
