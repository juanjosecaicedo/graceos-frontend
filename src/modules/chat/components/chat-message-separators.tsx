"use client";

import { useTranslation } from "@/context/i18n-context";
import { formatDayLabel } from "../utils/day-label";

export function ChatDaySeparator({ date }: { date: string }) {
  const { t, locale } = useTranslation();

  return (
    <div className="mt-4 mb-1 flex justify-center">
      <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
        {formatDayLabel(date, t, locale)}
      </span>
    </div>
  );
}

export function ChatNewMessagesSeparator() {
  const { t } = useTranslation();

  return (
    <div className="mt-4 mb-1 flex items-center gap-3 text-xs font-semibold text-primary">
      <span className="h-px flex-1 bg-primary/30" />
      {t("chat.messages.new_messages")}
      <span className="h-px flex-1 bg-primary/30" />
    </div>
  );
}
