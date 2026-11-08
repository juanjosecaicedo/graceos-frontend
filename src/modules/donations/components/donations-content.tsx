"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { handleGenericFilterChange } from "@/lib/utils";
import { CampaignResource } from "@/modules/donations/types/campaigns";
import { DonationStatsCards } from "./donation-stats-cards";
import { getDonationColumns } from "./donation-columns";
import { DonationFormDialog } from "./donation-form-dialog";
import { PERMISSIONS } from "@/lib/permissions";
import { useDonationsContentState } from "./useDonationsContentState";

interface DonationsContentProps {
  campaigns: CampaignResource[];
  churchId?: number;
}

export default function DonationsContent({ campaigns, churchId }: DonationsContentProps) {
  const state = useDonationsContentState({ campaigns, churchId });
  const donations = useMemo(() => state.data?.data ?? [], [state.data]);
  const columns = useMemo(() => getDonationColumns(state.t, state.locale), [state.t, state.locale]);

  const pagination = useMemo(
    () => ({
      page: state.data?.meta?.current_page ?? 1,
      pageSize: state.data?.meta?.per_page ?? 10,
      total: state.data?.meta?.total ?? 0,
    }),
    [state.data]
  );

  return (
    <>
      <DonationStatsCards
        totalDonations={state.data?.meta?.total_donations}
        monthlyIncome={state.data?.meta?.monthly_income}
        recordsTotal={state.data?.meta?.total}
        isLoading={state.isLoading}
      />
      <DataTable
        columns={columns}
        data={donations}
        searchKey="attributes.donor"
        searchPlaceholder={state.t("donations.table.search_placeholder")}
        filters={[]}
        loading={state.isLoading}
        onEdit={state.canEdit ? state.handleEdit : undefined}
        onDelete={state.canDelete ? state.handleDelete : undefined}
        onRefresh={state.refetch}
        pagination={{
          ...pagination,
          onPageChange: (page) => handleGenericFilterChange("page", page, state.setFiltersData),
          onPageSizeChange: (pageSize) => handleGenericFilterChange("perPage", pageSize, state.setFiltersData),
        }}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.DONATIONS.CREATE]}>
            <DonationFormDialog
              isOpen={state.isDialogOpen}
              onOpenChange={state.setIsDialogOpen}
              form={state.form}
              onSubmit={state.onSubmit}
              selectedDonation={state.selectedDonation}
              onReset={state.handleReset}
              campaigns={campaigns}
              churchId={state.campaignChurchId}
            />
          </PermissionGuard>
        }
        enableSelection={false}
        enableSorting={true}
        emptyMessage={state.t("donations.table.empty_message")}
        showConfirmOnDelete={true}
      />
    </>
  );
}
