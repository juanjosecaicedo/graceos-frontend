import {mysqlTable, varchar, boolean, int, uniqueIndex} from "drizzle-orm/mysql-core"
import {id, color, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {members} from "@/drizzle/schema/members";
import {relations} from "drizzle-orm";

export const teams = mysqlTable("teams", {
  id,
  name: varchar("name", {length: 100}).notNull(),
  color,
  apkDownloadUrl: varchar("apk_download_url", {length: 500}),
  createdAt,
  updatedAt,
})

export const memberTeams = mysqlTable("member_teams", {
  id,
  memberId: int("member_id").references(() => members.id).notNull(),
  teamId: int("team_id").references(() => teams.id).notNull(),
  teamLead: boolean("teamlead").notNull().default(false),
  createdAt,
  updatedAt,
}, (table) => ({
  uniqueMemberTeam: uniqueIndex("unique_member_team").on(table.memberId, table.teamId),
}))

export const teamRelations = relations(teams, ({many}) => ({
  members: many(memberTeams)
}))

export const memberTeamsRelations = relations(memberTeams, ({one}) => ({
  team: one(teams),
  member: one(members)
}))


export type Teams = typeof teams.$inferSelect
export type NewTeam = typeof teams.$inferInsert

export type MemberTeam = typeof memberTeams.$inferSelect
export type NewMemberTeam = typeof memberTeams.$inferInsert