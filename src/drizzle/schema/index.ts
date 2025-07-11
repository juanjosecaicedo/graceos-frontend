export * from "./users"
export * from "./roles"
export * from "./roles-permissions"
export * from "./members"
export * from "./events"
export * from "./finances"
export * from "./teams"
export * from "./volunteers"
export * from "./attendance"
export * from "./churches"
export * from "./notifications"
export * from "./personas"
export * from "./qr-codes"

/* Objeto schema consolidado para drizzle() */
import {
  users,
  roles,
  rolesPermissions,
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
  notifications,
  personas,
  qrCodes,
} from "./index"

export const schema = {
  users,
  roles,
  rolesPermissions,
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
  notifications,
  personas,
  qrCodes,
}
