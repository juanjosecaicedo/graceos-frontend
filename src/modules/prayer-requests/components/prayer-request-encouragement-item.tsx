"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { PrayerEncouragementAction, PrayerEncouragementResource } from "../types";

interface Props {
  item: PrayerEncouragementResource;
  canModerate: boolean;
  disabled: boolean;
  formatDate: (val: string | null | undefined) => string;
  onModerate: (action: PrayerEncouragementAction) => void;
}

export function PrayerRequestEncouragementItem({ item, canModerate, disabled, formatDate, onModerate }: Props) {
  const { t } = useTranslation();
  const { body, status, member, created_at, moderated_by_name } = item.attributes;
  const name = member?.full_name ?? t("prayer_requests.encouragements.unknown_member");

  return (
    <div className="flex items-start gap-3 border-t py-3 first:border-t-0">
      <UserAvatar name={name} avatar={member?.avatar_url ?? undefined} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">{name}</span>
          <span className="text-xs text-muted-foreground">{formatDate(created_at)}</span>
          {status !== "published" && (
            <Badge variant="secondary">{t(`prayer_requests.encouragements.status.${status}`)}</Badge>
          )}
        </div>
        <p className={status === "hidden" ? "mt-1 text-sm italic text-muted-foreground" : "mt-1 text-sm"}>{body}</p>
        {status === "hidden" && moderated_by_name && (
          <p className="mt-1 text-xs text-muted-foreground">
            {t("prayer_requests.encouragements.hidden_by", { name: moderated_by_name })}
          </p>
        )}
      </div>
      {canModerate && (
        <div className="flex shrink-0 gap-2">
          {status === "pending" && (
            <Button size="sm" disabled={disabled} onClick={() => onModerate("approve")}>
              {t("prayer_requests.encouragements.approve")}
            </Button>
          )}
          <Button
            size="sm" variant="outline" disabled={disabled}
            onClick={() => onModerate(status === "hidden" ? "approve" : "hide")}
          >
            {t(status === "hidden" ? "prayer_requests.encouragements.show" : "prayer_requests.encouragements.hide")}
          </Button>
        </div>
      )}
    </div>
  );
}
