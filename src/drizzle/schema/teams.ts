import {mysqlTable, varchar, boolean, int, uniqueIndex} from "drizzle-orm/mysql-core"
import {id, color, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {members} from "@/modules/members/db-schema/members";
import {relations} from "drizzle-orm";
import {users} from "@/drizzle/schema/users";
import {churches} from "@/modules/churches/db-schema/churches";

export const teams = mysqlTable("teams", {
  id,
  churchId: int("church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  name: varchar("name", {length: 100}).notNull(),
  color,
  apkDownloadUrl: varchar("apk_download_url", {length: 500}),
  createdAt,
  updatedAt,
})

export const memberTeams = mysqlTable("member_teams", {
  id,
  memberId: int("member_id").references(() => members.id, {
    onUpdate: "cascade",
    onDelete: "cascade",
  }).notNull(),
  teamId: int("team_id").references(() => teams.id, {
    onUpdate: "cascade",
    onDelete: "cascade",
  }).notNull(),
  teamLead: boolean("teamlead").notNull().default(false),
  createdAt,
  updatedAt,
}, (table) => ({
  uniqueMemberTeam: uniqueIndex("unique_member_team").on(table.memberId, table.teamId),
}))

export const teamsRelations = relations(teams, ({many}) => ({
  members: many(memberTeams, {relationName: "members"})
}))

export const memberTeamsRelations = relations(memberTeams, ({one}) => ({
  team: one(teams, {
    relationName: "members",
    fields: [memberTeams.teamId],
    references: [teams.id]
  }),
  member: one(members, {
    fields: [memberTeams.memberId],
    references: [members.id],
  }),
}));


export type Teams = typeof teams.$inferSelect
export type NewTeam = typeof teams.$inferInsert

export type MemberTeam = typeof memberTeams.$inferSelect
export type NewMemberTeam = typeof memberTeams.$inferInsert