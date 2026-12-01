"use client";

import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useWorshipPlan } from "../../hooks/useWorshipPlans";
import { useWorshipPlanMutations } from "../../hooks/useWorshipPlanMutations";
import { useWorshipPlanDetailMutations } from "../../hooks/useWorshipPlanDetailMutations";
import { PlanDetailHeader } from "./plan-detail-header";
import { PlanSetlistTab } from "./plan-setlist-tab";
import { PlanTeamTab } from "./plan-team-tab";

export function PlanDetailContent({ planId }: { planId: string }) {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const canManage = hasPermission(PERMISSIONS.WORSHIP.MANAGE);
  const { data, isLoading } = useWorshipPlan(planId);
  const { updatePlan, publishPlan, deletePlan } = useWorshipPlanMutations(planId);
  const { replaceSetlist, removeAssignment } = useWorshipPlanDetailMutations(planId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  const plan = data?.data;
  if (!plan) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        {t("worship.plans.not_found")}
      </p>
    );
  }

  const canEditSetlist = Boolean(canManage || plan.attributes.can_edit_setlist);

  return (
    <div className="space-y-5">
      <PlanDetailHeader
        plan={plan}
        canManage={canManage}
        isBusy={updatePlan.isPending || publishPlan.isPending || deletePlan.isPending}
        onUpdate={async (vals) => {
          await updatePlan.mutateAsync({ id: plan.id, ...vals });
        }}
        onPublish={async () => {
          await publishPlan.mutateAsync(plan.id);
        }}
        onDelete={async () => {
          await deletePlan.mutateAsync(plan.id);
          router.push(`/${locale}/worship`);
        }}
      />
      <Tabs defaultValue="team">
        <TabsList>
          <TabsTrigger value="team">
            {t("worship.plans.tabs.team")} ({plan.attributes.assignments?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="setlist">
            {t("worship.plans.tabs.setlist")} ({plan.attributes.setlist?.length ?? 0})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="team" className="mt-4">
          <PlanTeamTab
            plan={plan}
            canManage={canManage}
            isRemoving={removeAssignment.isPending}
            onRemove={(assignmentId) => removeAssignment.mutate(assignmentId)}
          />
        </TabsContent>
        <TabsContent value="setlist" className="mt-4">
          <PlanSetlistTab
            key={JSON.stringify(plan.attributes.setlist ?? [])}
            plan={plan}
            canEdit={canEditSetlist}
            isSaving={replaceSetlist.isPending}
            onSave={async (items) => {
              await replaceSetlist.mutateAsync(items);
            }}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
