"use client";

import { Bell, Home, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { useMemberFamily } from "../hooks/useMemberFamily";

export function MemberFamilyPreferencesTab({ memberId }: { memberId: string }) {
  const { t } = useTranslation();
  const { data, isLoading } = useMemberFamily(memberId);

  if (isLoading) return <Skeleton className="h-48 w-full rounded-lg" />;

  const prefs = data?.data?.preferences;
  const family = data?.data?.family;
  const members = family?.attributes?.members ?? [];

  const prefItems = prefs
    ? [
        { key: "notify_push", enabled: prefs.notify_push },
        { key: "notify_whatsapp", enabled: prefs.notify_whatsapp },
        { key: "notify_email", enabled: prefs.notify_email },
        { key: "show_birthday_in_community", enabled: prefs.show_birthday_in_community },
      ]
    : [];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Bell className="h-4 w-4" />{t("members.preferences.title")}</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {prefs ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {prefItems.map((item) => (
                <div key={item.key} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                  <span>{t(`members.preferences.${item.key}`)}</span>
                  <Badge variant={item.enabled ? "default" : "secondary"}>
                    {item.enabled ? t("common.yes") : t("common.no")}
                  </Badge>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm sm:col-span-2">
                <span>{t("members.preferences.preferred_language")}</span>
                <Badge variant="outline" className="uppercase">{prefs.preferred_language}</Badge>
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">{t("members.preferences.empty")}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Home className="h-4 w-4" />{family ? family.attributes.name : t("members.family.title")}</CardTitle></CardHeader>
        <CardContent className="space-y-2.5">
          {!family ? (
            <p className="text-xs text-muted-foreground">{t("members.family.empty")}</p>
          ) : (
            <>
              {family.attributes.address && (
                <p className="text-xs text-muted-foreground">{family.attributes.address}</p>
              )}
              {members.length === 0 ? (
                <p className="text-xs text-muted-foreground">{t("members.family.no_members")}</p>
              ) : (
                members.map((fm) => {
                  const name = fm.member?.full_name || `#${fm.member_id}`;
                  return (
                    <div key={fm.id} className="flex items-center justify-between rounded-lg border p-2.5">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar name={name} color={fm.member?.color} avatar={fm.member?.avatar_url ?? undefined} />
                        <div>
                          <p className="text-sm font-medium">{name}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Users className="h-3 w-3" /> {t(`members.family.relationships.${fm.relationship}`)}
                          </p>
                        </div>
                      </div>
                      {fm.is_primary_contact && <Badge variant="outline">{t("members.family.primary_contact")}</Badge>}
                    </div>
                  );
                })
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
