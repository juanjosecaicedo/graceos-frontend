import {db} from "@/drizzle/db"
import {sql, and, inArray, eq} from "drizzle-orm"
import {members} from "@/modules/members/db-schema/members"
import {memberTeams, teams} from "@/drizzle/schema/teams"
import {attendance} from "@/drizzle/schema/attendance"
import {churches} from "@/modules/churches/db-schema/churches";

export interface SpiritualTrackingItem {
  id: string
  memberId: string
  memberName: string
  level: "new_believer" | "growing" | "mature" | "leader"
  baptized: boolean
  lastCounseling: string
  prayerRequests: string[]
  spiritualGifts: string[]
  ministryInvolvement: string[]
  growthAreas: string[]
  notes: string
  progress: number
}

function levelFromProgress(progress: number): SpiritualTrackingItem["level"] {
  if (progress >= 85) return "leader"
  if (progress >= 60) return "mature"
  if (progress >= 30) return "growing"
  return "new_believer"
}

class SpiritualTrackingServiceClass {
  /**
   * Compute spiritual tracking statistics per member based on
   * - Team memberships
   * - Attendance (distinct days marked as 'present' within the last `daysWindow` days)
   */
  async getTracking(daysWindow = 90, requestOrChurchId?: any): Promise<SpiritualTrackingItem[]> {
    // 1) Load members (basic fields)
    let churchIds: number[] | undefined = undefined;

    if (typeof requestOrChurchId === 'number') {
      churchIds = [requestOrChurchId];
    } else if (requestOrChurchId) {
      const { BaseService } = await import("@/services/baseService");
      churchIds = await (BaseService as any).getChurchIds(requestOrChurchId);
    }

    const conditions = []
    if (churchIds && churchIds.length > 0) {
      conditions.push(inArray(members.churchId, churchIds))
}

    const allMembers = await db
      .select({id: members.id, firstName: members.firstName, lastName: members.lastName, baptized: members.baptized})
      .from(members)
      .innerJoin(churches, eq(churches.id, members.churchId))
      .where(and(...conditions))

    if (allMembers.length === 0) return []

    const memberIds = allMembers.map((m) => m.id)


    // 2) Team participations per member
    const teamsAgg = await db
      .select({memberId: memberTeams.memberId, teamCount: sql<number>`COUNT(*)`})
      .from(memberTeams)
      .where(inArray(memberTeams.memberId, memberIds))
      .groupBy(memberTeams.memberId)

    const teamCountByMember = new Map<number, number>()
    for (const row of teamsAgg) {
      teamCountByMember.set(row.memberId as unknown as number, Number((row as any).teamCount))
    }

    // 2b) Obtain team names per member for ministry involvement
    const memberTeamsList = await db
      .select({
        memberId: memberTeams.memberId,
        teamName: teams.name,
      })
      .from(memberTeams)
      .innerJoin(teams, eq(memberTeams.teamId, teams.id))
      .where(inArray(memberTeams.memberId, memberIds))

    const teamsByMember = new Map<number, string[]>()
    for (const row of memberTeamsList) {
      const key = row.memberId as unknown as number
      const name = String((row as any).teamName ?? "")
      if (!name) continue
      const arr = teamsByMember.get(key)
      if (arr) arr.push(name)
      else teamsByMember.set(key, [name])
    }

    // 3) Attendance per member (distinct days) in the last N days, status present
    const now = new Date()
    const start = new Date(now)
    start.setDate(start.getDate() - daysWindow)

    const attendanceAgg = await db
      .select({
        memberId: attendance.memberId,
        distinctDays: sql<number>`COUNT(DISTINCT
        ${attendance.attendanceDate}
        )`,
      })
      .from(attendance)
      .where(
        and(
          inArray(attendance.memberId, memberIds),
          sql`${attendance.status}
          = 'present'`,
          sql`${attendance.attendanceDate}
          >=
          ${start.toISOString().slice(0, 10)}`
        )
      )
      .groupBy(attendance.memberId)

    const daysByMember = new Map<number, number>()
    for (const row of attendanceAgg) {
      daysByMember.set(row.memberId as unknown as number, Number((row as any).distinctDays))
    }

    // 4) Build response with computed progress
    const MAX_TEAMS_FOR_SCORE = 3
    const MAX_ATTENDANCE_DAYS = 12 // approx. 12 services in 90 days (~weekly)
    const WEIGHT_TEAMS = 0.5
    const WEIGHT_ATTENDANCE = 0.5

    const data: SpiritualTrackingItem[] = allMembers.map((m) => {
      const tCount = teamCountByMember.get(m.id) ?? 0
      const aDays = daysByMember.get(m.id) ?? 0

      const teamScore = Math.min(tCount, MAX_TEAMS_FOR_SCORE) / MAX_TEAMS_FOR_SCORE
      const attendanceScore = Math.min(aDays, MAX_ATTENDANCE_DAYS) / MAX_ATTENDANCE_DAYS

      const progress = Math.round((teamScore * WEIGHT_TEAMS + attendanceScore * WEIGHT_ATTENDANCE) * 100)

      const memberName = `${m.firstName ?? ''} ${m.lastName ?? ''}`.trim() || `Miembro ${m.id}`

      return {
        id: String(m.id),
        memberId: String(m.id),
        memberName,
        level: levelFromProgress(progress),
        baptized: Boolean((m as any).baptized ?? false),
        lastCounseling: "",
        prayerRequests: [],
        spiritualGifts: [],
        ministryInvolvement: teamsByMember.get(m.id) ?? [],
        growthAreas: [],
        notes: "",
        progress,
      }
    })

    return data
  }
}

export const SpiritualTrackingService = new SpiritualTrackingServiceClass()
