"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useMemberFamily } from "../../../hooks/useMemberFamily";
import { ProfileSection } from "../profile-section";

export function PreferencesTab({ memberId, name }: { memberId: string; name: string }) {
  const { t } = useTranslation();
  const { data, isLoading } = useMemberFamily(memberId);
  const preferences = data?.data.preferences;

  if (isLoading) return <Skeleton className="h-64 max-w-2xl rounded-xl" />;

  const channel = (enabled: boolean) => t(`members.profile.preferences.${enabled ? "receives" : "does_not_receive"}`);
  const rows = preferences && [
    { key: "whatsapp", value: channel(preferences.notify_whatsapp) },
    { key: "push", value: channel(preferences.notify_push) },
    { key: "email", value: channel(preferences.notify_email) },
    { key: "birthday", value: t(`members.profile.preferences.${preferences.show_birthday_in_community ? "visible" : "hidden"}`) },
    { key: "language", value: t(`members.profile.preferences.languages.${preferences.preferred_language === "en" ? "en" : "es"}`) },
  ];

  return (
    <ProfileSection title={t("members.profile.preferences.title")} className="max-w-2xl">
      <p className="text-muted-foreground">{t("members.profile.preferences.hint", { name })}</p>
      {rows ? (
        <dl className="divide-y border-t">
          {rows.map(({ key, value }) => (
            <div key={key} className="flex justify-between gap-4 py-3">
              <dt>{t(`members.profile.preferences.${key}`)}</dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-muted-foreground">{t("members.preferences.empty")}</p>
      )}
    </ProfileSection>
  );
}
