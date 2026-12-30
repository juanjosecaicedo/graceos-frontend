"use client";

import Link from "next/link";
import { useTranslation } from "@/context/i18n-context";
import type { MemberCare, MemberCareItem } from "../../../types/profile";
import { formatDateTime } from "../../../utils/memberProfile";
import { ProfileSection } from "../profile-section";

export function CareCard({ care }: { care: MemberCare }) {
  const { t, locale } = useTranslation();
  const { next, last, pending_visits } = care;
  const isEmpty = !next && !last && pending_visits === 0;

  return (
    <ProfileSection title={t("members.profile.care.title")}>
      {isEmpty && <p className="text-pretty text-muted-foreground">{t("members.profile.care.empty")}</p>}
      {pending_visits > 0 && (
        <p>
          <span className="font-semibold text-amber-800 dark:text-amber-200">
            {pending_visits === 1 ? t("members.profile.care.pending_one") : t("members.profile.care.pending_many", { count: pending_visits })}
          </span>{" "}
          <Link href={`/${locale}/pastoral-visits`} className="font-medium underline underline-offset-4">{t("members.profile.care.see_visits")}</Link>
        </p>
      )}
      {(next || last) && (
        <div className="grid gap-5 sm:grid-cols-2">
          {next && <CareDetail label={t("members.profile.care.next")} item={next} />}
          {last && <CareDetail label={t("members.profile.care.last")} item={last} />}
        </div>
      )}
    </ProfileSection>
  );
}

function CareDetail({ label, item }: { label: string; item: MemberCareItem }) {
  const { t, locale } = useTranslation();
  const kind = item.type === "visit"
    ? t(`pastoral_visits.types.${item.visit_type}`)
    : [t("members.profile.care.appointment"), item.title].filter(Boolean).join(": ");

  return (
    <div className="flex flex-col gap-0.5">
      <h3 className="text-muted-foreground">{label}</h3>
      {item.at && <p className="font-semibold first-letter:uppercase">{formatDateTime(item.at, locale)}</p>}
      <p>{item.assignee ? t("members.profile.care.with", { kind, name: item.assignee }) : kind}</p>
      {item.outcome && <p className="line-clamp-3 text-pretty text-muted-foreground">{item.outcome}</p>}
    </div>
  );
}
