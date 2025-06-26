/**
 * Compatibilidad con código antiguo que importaba desde `lib/db/schema`.
 * Re-exportamos todo lo que existe en la nueva estructura `lib/db/schemas`.
 */

export {
  users,
  roles,
  members,
  events,
  finances,
  teams,
  // alias solicitado por el build:
  volunteers as volunteerOpportunities,
} from "./schemas"

export { schema } from "./schemas"
