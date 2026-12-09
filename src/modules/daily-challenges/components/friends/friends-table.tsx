"use client";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import { useFriendChallengeMutations } from "../../hooks/useFriendChallengeMutations";
import { FriendChallengeResource } from "../../types";
import { formatDay } from "../competitions/competition-dates";
import { FriendsConfirmButton } from "./friends-confirm-button";
import { FriendsCover } from "./friends-cover";
import { FriendsStageBadge } from "./friends-stage-badge";

const COLUMNS = ["name", "format", "scope", "players", "dates", "stage", "actions"] as const;

/** Friend challenges with who created them, who plays and the admin actions. */
export function FriendsTable({ challenges, canManage }: { challenges: FriendChallengeResource[]; canManage: boolean }) {
  const { t, locale } = useTranslation();
  const { approve, cancel } = useFriendChallengeMutations();
  const k = (key: string, params?: Record<string, string | number>) => t(`daily_challenges.friends.${key}`, params);

  if (challenges.length === 0) return <p className="p-8 text-center text-sm text-muted-foreground">{k("empty")}</p>;

  return (
    <div className="overflow-x-auto">
      <Table className="min-w-[740px]">
        <TableHeader><TableRow>{COLUMNS.map((c) => <TableHead key={c}>{k(`columns.${c}`)}</TableHead>)}</TableRow></TableHeader>
        <TableBody>
          {challenges.map(({ id, attributes: c }) => (
            <TableRow key={id}>
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <FriendsCover cover={c.cover} />
                  <div className="flex flex-col">
                    <span className="font-medium">{c.name}</span>
                    <span className="text-xs text-muted-foreground">{k("created_by", { name: c.creator_name, church: c.church_name ?? "—" })}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell>{k(`format.${c.format}`)}</TableCell>
              <TableCell>{k(`scope.${c.scope}`)}</TableCell>
              <TableCell className="whitespace-nowrap">
                {c.format === "teams" ? k("players_teams", { teams: c.teams_count, count: c.players_count }) : k("players_solo", { count: c.players_count })}
                {c.invited_count > 0 && <span className="block text-xs text-muted-foreground">{k("invited", { count: c.invited_count })}</span>}
              </TableCell>
              <TableCell className="whitespace-nowrap">{`${formatDay(c.starts_on, locale)} – ${formatDay(c.ends_on, locale)}`}</TableCell>
              <TableCell>
                <FriendsStageBadge stage={c.stage} />
                {c.winner_name && <span className="mt-1 block text-xs text-muted-foreground">{k("winner", { name: c.winner_name })}</span>}
              </TableCell>
              <TableCell className="whitespace-nowrap text-right">
                {canManage && c.stage === "pending" && (
                  <Button size="sm" variant="outline" disabled={approve.isPending} onClick={() => approve.mutate(id)}>{k("approve")}</Button>
                )}
                {canManage && ["pending", "lobby", "active"].includes(c.stage) && (
                  <FriendsConfirmButton
                    label={k("cancel")} title={k("cancel_title", { name: c.name })} description={k("cancel_description")}
                    disabled={cancel.isPending} onConfirm={() => cancel.mutate(id)}
                  />
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
