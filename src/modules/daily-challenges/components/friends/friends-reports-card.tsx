"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { useFriendReports } from "../../hooks/useFriendChallenges";
import { useFriendChallengeMutations } from "../../hooks/useFriendChallengeMutations";
import { FriendsConfirmButton } from "./friends-confirm-button";
import { FriendsRenameDialog } from "./friends-rename-dialog";

/** Names members reported: rename, cancel the challenge or dismiss. */
export function FriendsReportsCard({ canEdit }: { canEdit: boolean }) {
  const { t } = useTranslation();
  const { data } = useFriendReports();
  const { resolve } = useFriendChallengeMutations();
  const reports = data?.data ?? [];
  const k = (name: string, params?: Record<string, string | number>) => t(`daily_challenges.friends.reports.${name}`, params);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-base">{k("title")}</CardTitle>
        {reports.length > 0 && <Badge variant="outline" className="rounded-full border-transparent bg-amber-100 text-amber-900">{k("pending", { count: reports.length })}</Badge>}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {reports.length === 0 && <p className="text-sm text-muted-foreground">{k("empty")}</p>}
        {reports.map(({ id, attributes: r }) => (
          <div key={id} className="flex flex-col gap-2 rounded-lg border p-3">
            <span className="text-sm">
              <b>{k(`target_${r.target}`)}</b> · {r.target === "team" ? k("in_challenge", { name: r.reported_name, challenge: r.challenge_name }) : `«${r.reported_name}»`}
            </span>
            <span className="text-xs text-muted-foreground">{k("by", { name: r.reporter_name })}{r.reason ? ` · ${r.reason}` : ""}</span>
            {canEdit && (
              <div className="flex flex-wrap gap-1.5">
                <FriendsRenameDialog current={r.reported_name} isTeam={r.target === "team"} disabled={resolve.isPending}
                  onRename={(name) => resolve.mutate({ id, action: "rename", name })} />
                <FriendsConfirmButton label={k("cancel")} title={k("cancel_title")} description={k("cancel_description")}
                  disabled={resolve.isPending} onConfirm={() => resolve.mutate({ id, action: "cancel" })} />
                <Button variant="ghost" size="sm" disabled={resolve.isPending} onClick={() => resolve.mutate({ id, action: "dismiss" })}>{k("dismiss")}</Button>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
