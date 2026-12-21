"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { AlertConfirm } from "@/components/alert-confirm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipOrganizers } from "../../hooks/useWorshipSettings";
import { useWorshipSettingsMutations } from "../../hooks/useWorshipSettingsMutations";
import { WorshipOrganizerResource } from "../../types";
import { OrganizerAddForm } from "./organizer-add-form";

interface Props {
  churchId: number;
  canManageOrganizers: boolean;
}

export function WorshipOrganizersCard({ churchId, canManageOrganizers }: Props) {
  const { t } = useTranslation();
  const { data } = useWorshipOrganizers(churchId);
  const { addOrganizer, removeOrganizer } = useWorshipSettingsMutations(churchId);
  const [toRemove, setToRemove] = useState<WorshipOrganizerResource | null>(null);
  const organizers = data?.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("worship.organizers.title")}</CardTitle>
        <CardDescription>{t("worship.organizers.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {canManageOrganizers && (
          <OrganizerAddForm
            key={churchId}
            churchId={churchId}
            isAdding={addOrganizer.isPending}
            onAdd={async (payload) => { await addOrganizer.mutateAsync(payload); }}
          />
        )}
        {organizers.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">{t("worship.organizers.empty")}</p>
        ) : (
          <div className="divide-y rounded-lg border">
            {organizers.map((org) => (
              <div key={org.id} className="flex items-center justify-between gap-3 p-3">
                <div className="flex items-center gap-3">
                  <UserAvatar name={org.attributes.full_name} avatar={org.attributes.avatar_url ?? undefined} className="size-8" />
                  <div>
                    <p className="text-sm font-medium">{org.attributes.full_name}</p>
                    <Badge variant="secondary" className="mt-0.5 text-[11px]">
                      {t(`worship.organizers.roles.${org.attributes.role}`)}
                    </Badge>
                  </div>
                </div>
                {canManageOrganizers && (
                  <Button size="icon" variant="ghost" onClick={() => setToRemove(org)} aria-label={t("worship.common.remove")}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <AlertConfirm
        open={Boolean(toRemove)}
        title={t("worship.organizers.remove_title")}
        message={t("worship.organizers.remove_message")}
        confirmText={t("worship.common.remove")}
        cancelText={t("worship.common.cancel")}
        onCancel={() => setToRemove(null)}
        onConfirm={async () => {
          if (toRemove) await removeOrganizer.mutateAsync(toRemove.id);
          setToRemove(null);
        }}
      />
    </Card>
  );
}
