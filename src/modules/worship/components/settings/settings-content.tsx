"use client";

import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useChurchScope } from "@/modules/church-scope/context";
import { WorshipNavTabs } from "../shared/worship-nav-tabs";
import { WorshipOrganizersCard } from "./worship-organizers-card";
import { WorshipPositionsCard } from "./worship-positions-card";
import { WorshipTeamsCard } from "./worship-teams-card";
import { WorshipUnavailabilitiesCard } from "./worship-unavailabilities-card";

export function SettingsContent() {
  const { hasPermission } = usePermissions();
  const canManage = hasPermission(PERMISSIONS.WORSHIP.MANAGE);
  const canManageOrganizers = hasPermission(PERMISSIONS.WORSHIP.MANAGE_ORGANIZERS);
  const { churchId: activeChurchId = 0 } = useChurchScope();

  return (
    <div className="flex flex-col gap-5">
      <WorshipNavTabs active="settings" />
      <div className="grid gap-6 lg:grid-cols-2">
        <WorshipTeamsCard churchId={activeChurchId} canManage={canManage} />
        <WorshipPositionsCard churchId={activeChurchId} canManage={canManage} />
        <WorshipOrganizersCard
          churchId={activeChurchId}
          canManageOrganizers={canManageOrganizers}
        />
        {canManage && <WorshipUnavailabilitiesCard churchId={activeChurchId} />}
      </div>
    </div>
  );
}
