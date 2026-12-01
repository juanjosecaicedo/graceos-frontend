"use client";

import { Loader2 } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import { useRecipientsPreview } from "@/hooks/use-recipients";
import type { NotificationRecipients } from "@/types/notifications";

interface RecipientsPreviewProps {
  recipients: NotificationRecipients;
  /** Church that owns the event/news; required to size "local_church". */
  churchId?: number | null;
}

export function RecipientsPreview({ recipients, churchId }: RecipientsPreviewProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, isFetching } = useRecipientsPreview(
    recipients,
    churchId,
  );

  if (
    recipients.mode === "custom" &&
    !(recipients.segments ?? []).some((s) => s.ids.length > 0)
  ) {
    return null;
  }

  if (recipients.mode === "local_church" && !churchId) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("notification_recipients.preview.select_church")}
      </p>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("notification_recipients.preview.unavailable")}
      </p>
    );
  }

  if (isLoading || !data) {
    return (
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        {t("notification_recipients.preview.loading")}
      </p>
    );
  }

  return (
    <p
      className={cn(
        "flex items-center gap-1.5 text-sm text-muted-foreground",
        isFetching && "opacity-70",
      )}
    >
      {isFetching && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {data.count === 1
        ? t("notification_recipients.preview.count_one")
        : t("notification_recipients.preview.count_other", { count: data.count })}
      {" "}
      {t("notification_recipients.preview.email_hint")}
    </p>
  );
}
