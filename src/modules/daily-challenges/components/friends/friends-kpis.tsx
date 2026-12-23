"use client"

import { Bell, Flame, UserPlus, Users } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import type { FriendChallengeStats } from "../../types"

export function FriendsKpis({ stats }: { stats?: FriendChallengeStats }) {
  const { t } = useTranslation()
  const k = (key: string, params?: Record<string, string | number>) =>
    t(`daily_challenges.friends.kpis.${key}`, params)
  const s = stats

  return (
    <StatCardsGrid skeletonCount={4}>
      <StatCard
        icon={Flame}
        label={k("running")}
        value={s?.running ?? 0}
        note={k("running_hint", { teams: s?.running_teams ?? 0, solo: s?.running_solo ?? 0 })}
      />
      <StatCard
        icon={Users}
        label={k("players")}
        value={s?.players ?? 0}
        note={s?.players_percent == null ? "—" : k("players_hint", { percent: s.players_percent })}
      />
      <StatCard
        icon={UserPlus}
        label={k("forming")}
        value={s?.forming ?? 0}
        note={[
          k("forming_hint", { count: s?.pending_invitations ?? 0 }),
          s?.pending_approval ? k("approval_hint", { count: s.pending_approval }) : null,
        ]
          .filter(Boolean)
          .join(" · ")}
      />
      <StatCard
        icon={Bell}
        label={k("nudges")}
        value={s?.nudges_week ?? 0}
        note={s?.nudges_answered_percent == null ? "—" : k("nudges_hint", { percent: s.nudges_answered_percent })}
      />
    </StatCardsGrid>
  )
}
