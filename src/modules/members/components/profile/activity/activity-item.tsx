"use client";

import { useTranslation } from "@/context/i18n-context";
import type { MemberActivityAttributes } from "../../../types/profile";
import { formatShortDate } from "../../../utils/memberProfile";

export function ActivityItem({ activity }: { activity: MemberActivityAttributes }) {
  const { t, locale } = useTranslation();
  const { type, date, title, person, detail } = activity;
  const context = [title, person && t("members.profile.activity.with", { name: person })].filter(Boolean).join(", ");

  return (
    <li className="flex flex-col gap-x-5 gap-y-0.5 px-5 py-4 sm:flex-row">
      <time dateTime={date} className="w-36 shrink-0 text-muted-foreground">{formatShortDate(date, locale)}</time>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t(`members.profile.activity.types.${type}`)}</p>
        {context && <p className="wrap-break-word text-muted-foreground first-letter:uppercase">{context}</p>}
        {detail && <p className="text-pretty wrap-break-word">{detail}</p>}
      </div>
    </li>
  );
}
