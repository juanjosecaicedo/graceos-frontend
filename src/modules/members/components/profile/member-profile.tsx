"use client";

import { useState } from "react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import type { MemberAttributes } from "../../types/members";
import { ActivityTab } from "./activity/activity-tab";
import { PendingNotice } from "./pending-notice";
import { ProfileHeader } from "./profile-header";
import { SummaryTab } from "./summary/summary-tab";
import { DetailsTab } from "./tabs/details-tab";
import { PreferencesTab } from "./tabs/preferences-tab";

const TABS = ["summary", "activity", "details", "preferences"] as const;
/** Form of the summary that is open. */
export type OpenForm = "emergency" | "family" | null;

export function MemberProfile({ memberId, attrs }: { memberId: string; attrs: MemberAttributes }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<string>("summary");
  const [openForm, setOpenForm] = useState<OpenForm>(null);

  const completeInSummary = (form: OpenForm) => {
    setTab("summary");
    setOpenForm(form);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <ProfileHeader memberId={memberId} attrs={attrs} />
      <PermissionGuard permissions={[PERMISSIONS.MEMBERS.EDIT]}>
        <PendingNotice memberId={memberId} attrs={attrs} onComplete={completeInSummary} />
      </PermissionGuard>
      <Tabs value={tab} onValueChange={setTab} className="gap-5">
        <div className="no-scrollbar overflow-x-auto border-b">
          <TabsList variant="line" className="h-11! gap-4 p-0">
            {TABS.map((item) => (
              <TabsTrigger key={item} value={item} className="px-1 font-semibold after:bottom-0! after:bg-primary">
                {t(`members.profile.tabs.${item}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value="summary">
          <SummaryTab memberId={memberId} attrs={attrs} openForm={openForm} onOpenForm={setOpenForm} />
        </TabsContent>
        <TabsContent value="activity"><ActivityTab memberId={memberId} /></TabsContent>
        <TabsContent value="details"><DetailsTab memberId={memberId} attrs={attrs} /></TabsContent>
        <TabsContent value="preferences"><PreferencesTab memberId={memberId} name={attrs.first_name} /></TabsContent>
      </Tabs>
    </div>
  );
}
