"use client";

import Link from "next/link";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import type { MemberAttributes } from "../../../types/members";
import { formatLongDate } from "../../../utils/memberDetailHelpers";
import { getDetailGroups } from "../../../utils/memberDetailGroups";
import { ProfileSection } from "../profile-section";

export function DetailsTab({ memberId, attrs }: { memberId: string; attrs: MemberAttributes }) {
  const { t, locale } = useTranslation();

  const editLink = (section: string, title: string) => (
    <PermissionGuard permissions={[PERMISSIONS.MEMBERS.EDIT]}>
      <Button asChild variant="link" className="h-auto p-0 font-semibold dark:text-green-400">
        <Link href={`/${locale}/members/${memberId}/edit#section-${section}`} aria-label={t("members.profile.details.edit_group", { group: title })}>
          {t("members.profile.actions.edit")}
        </Link>
      </Button>
    </PermissionGuard>
  );

  return (
    <div className="flex max-w-4xl flex-col gap-5">
      {getDetailGroups(attrs, t, locale).map(({ key, section, items }) => {
        const title = t(`members.profile.details.${key}`);
        return (
          <ProfileSection key={key} title={title} action={editLink(section, title)}>
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className={value ? "mt-0.5 font-medium wrap-break-word" : "mt-0.5 text-muted-foreground"}>
                    {value || t("members.profile.not_recorded")}
                  </dd>
                </div>
              ))}
            </dl>
          </ProfileSection>
        );
      })}
      {attrs.notes && (
        <ProfileSection title={t("members.detail.notes")} action={editLink("additional", t("members.detail.notes"))}>
          <p className="leading-relaxed whitespace-pre-wrap">{attrs.notes}</p>
        </ProfileSection>
      )}
      <p className="text-xs text-muted-foreground">
        {t("members.profile.details.record", {
          created: formatLongDate(attrs.created_at?.slice(0, 10), locale) ?? "",
          updated: attrs.updated_at ?? "",
        })}
      </p>
    </div>
  );
}
