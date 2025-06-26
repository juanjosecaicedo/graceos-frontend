/**
 * Archivo de compatibilidad para imports antiguos: `import { users } from "lib/db/schemas"`
 *
 * Re-exporta explícitamente todos los modelos principales y establece el alias
 * `volunteerOpportunities` → `volunteers`.
 */

import { users } from "./schemas/users"
import { roles } from "./schemas/roles"
import { members } from "./schemas/members"
import { events } from "./schemas/events"
import { finances } from "./schemas/finances"
import { teams } from "./schemas/teams"
import { volunteers as volunteerOpportunities } from "./schemas/volunteers"
import { attendance } from "./schemas/attendance"

export { users, roles, members, events, finances, teams, volunteerOpportunities, attendance }

/**
 * Exportación agrupada para pasar el schema completo a Drizzle:
 *
 * import { schema } from "lib/db/schemas"
 * drizzle(pool, { schema, mode: "default" })
 */
export const schema = {
  users,
  roles,
  members,
  events,
  finances,
  teams,
  volunteerOpportunities,
  attendance,
}
