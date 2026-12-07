"use client";

import { usePermissions } from "@/components/auth/permission-guard";
import { Skeleton } from "@/components/ui/skeleton";
import { PERMISSIONS } from "@/lib/permissions";
import { useChurchScope } from "@/modules/church-scope/context";
import { useWorshipReminderRules, useWorshipTemplates } from "../../hooks/useWorshipTemplates";
import { WorshipNavTabs } from "../shared/worship-nav-tabs";
import { ReminderRulesCard } from "./reminder-rules-card";
import { TemplatesListCard } from "./templates-list-card";

export function TemplatesContent() {
  const { hasPermission } = usePermissions();
  const canManage = hasPermission(PERMISSIONS.WORSHIP.MANAGE);
  const { churchId: activeChurchId = 0 } = useChurchScope();
  const { data: tplData, isLoading: loadingTpl } = useWorshipTemplates(activeChurchId, canManage);
  const { data: rulesData, isLoading: loadingRules } = useWorshipReminderRules(
    activeChurchId,
    canManage,
  );

  const templates = tplData?.data ?? [];
  const rules = rulesData?.data ?? [];

  return (
    <div className="flex flex-col gap-5">
      <WorshipNavTabs active="templates" />
      {loadingTpl || loadingRules ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <TemplatesListCard
            churchId={activeChurchId}
            templates={templates}
            canManage={canManage}
          />
          <ReminderRulesCard
            churchId={activeChurchId}
            rules={rules}
            templates={templates}
            canManage={canManage}
          />
        </div>
      )}
    </div>
  );
}
