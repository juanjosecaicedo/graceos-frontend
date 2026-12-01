"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/data-table";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { PERMISSIONS } from "@/lib/permissions";
import { useWorshipChurch } from "../../hooks/useWorshipChurch";
import { useWorshipPlans } from "../../hooks/useWorshipPlans";
import { useWorshipPlanMutations } from "../../hooks/useWorshipPlanMutations";
import { WorshipChurchBar } from "../shared/worship-church-bar";
import { WorshipNavTabs } from "../shared/worship-nav-tabs";
import { getPlanColumns } from "./plan-columns";

const PLANS_SCHEMA = {
  from: { type: "string", defaultValue: "" },
  to: { type: "string", defaultValue: "" },
} as const;

export function PlansContent() {
  const { t, locale } = useTranslation();
  const { hasPermission } = usePermissions();
  const canManage = hasPermission(PERMISSIONS.WORSHIP.MANAGE);
  const { churches, activeChurchId, setActiveChurchId } = useWorshipChurch();
  const urlState = useTableUrlState({ schema: PLANS_SCHEMA, defaultPage: 1, defaultPageSize: 10 });

  const filters = useMemo(
    () => ({
      church_id: activeChurchId,
      from: urlState.filters.from || undefined,
      to: urlState.filters.to || undefined,
      page: urlState.page,
      per_page: urlState.perPage,
    }),
    [activeChurchId, urlState.filters.from, urlState.filters.to, urlState.page, urlState.perPage],
  );

  const { data, isLoading, refetch } = useWorshipPlans(filters);
  const { deletePlan } = useWorshipPlanMutations();
  const columns = useMemo(() => getPlanColumns({ t, locale }), [t, locale]);

  const handleSelectChurch = (id: number) => {
    setActiveChurchId(id);
    urlState.resetFilters();
  };

  return (
    <div className="flex flex-col gap-5">
      <WorshipNavTabs active="plans" />
      <WorshipChurchBar churches={churches} activeChurchId={activeChurchId} onSelectChurch={handleSelectChurch} />
      <div className="flex flex-wrap items-center gap-3">
        <Input type="date" aria-label={t("worship.plans.filters.from")} value={urlState.filters.from} onChange={(e) => urlState.setFilter("from", e.target.value)} className="w-[170px]" />
        <Input type="date" aria-label={t("worship.plans.filters.to")} value={urlState.filters.to} onChange={(e) => urlState.setFilter("to", e.target.value)} className="w-[170px]" />
        {(urlState.filters.from || urlState.filters.to) && (
          <Button variant="ghost" size="sm" onClick={() => urlState.resetFilters()}>{t("worship.common.clear_filters")}</Button>
        )}
      </div>
      <DataTable
        columns={columns}
        data={data?.data ?? []}
        loading={isLoading || deletePlan.isPending}
        onDelete={canManage ? (id) => deletePlan.mutate(id) : undefined}
        onRefresh={() => refetch()}
        onResetFilters={() => urlState.resetFilters()}
        pagination={{
          page: urlState.page,
          pageSize: urlState.perPage,
          total: data?.meta?.total ?? 0,
          onPageChange: urlState.setPage,
          onPageSizeChange: urlState.setPageSize,
        }}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.WORSHIP.MANAGE]}>
            <Button asChild>
              <Link href={`/${locale}/worship/plans/create`}>
                <Plus className="mr-1.5 size-4" />{t("worship.plans.actions.new")}
              </Link>
            </Button>
          </PermissionGuard>
        }
        enableSelection={false}
        showConfirmOnDelete
        emptyMessage={t("worship.plans.empty")}
      />
    </div>
  );
}
