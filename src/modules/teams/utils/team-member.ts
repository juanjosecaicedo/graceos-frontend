import type { InfiniteData, QueryClient, QueryKey } from "@tanstack/react-query"
import type { TeamMemberResource, TeamMembersCollection } from "@/modules/teams/types"
import { teamKeys } from "@/modules/teams/types/team-keys"

type Roster = InfiniteData<TeamMembersCollection>
export type RosterSnapshot = [QueryKey, Roster | undefined][]

export const memberName = (item: TeamMemberResource) =>
  `${item.attributes.member.data.first_name} ${item.attributes.member.data.last_name}`.trim()

/** Picks the `_one` / `_other` variant of a key, since the i18n hook has no plurals. */
export const pluralKey = (key: string, count: number) => `${key}_${count === 1 ? "one" : "other"}`

/** Applies `fn` to every cached page of a team's roster and returns what was there before. */
export const patchRoster = (
  client: QueryClient,
  teamId: string,
  fn: (items: TeamMemberResource[]) => TeamMemberResource[],
): RosterSnapshot => {
  const snapshots = client.getQueriesData<Roster>({ queryKey: teamKeys.rosters(teamId) })
  snapshots.forEach(([key, data]) => {
    if (!data) return
    client.setQueryData<Roster>(key, { ...data, pages: data.pages.map((p) => ({ ...p, data: fn(p.data) })) })
  })
  return snapshots
}

export const restoreRoster = (client: QueryClient, snapshots?: RosterSnapshot) =>
  snapshots?.forEach(([key, data]) => client.setQueryData(key, data))
