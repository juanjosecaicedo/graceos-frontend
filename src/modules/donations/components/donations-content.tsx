"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/auth/permission-guard";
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
  const { urlState } = state;
  const donations = useMemo(() => state.data?.data ?? [], [state.data]);
  const columns = useMemo(() => getDonationColumns(state.t, state.locale), [state.t, state.locale]);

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
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        filters={[]}
        onResetFilters={urlState.resetFilters}
        loading={state.isLoading}
        onEdit={state.canEdit ? state.handleEdit : undefined}
        onDelete={state.canDelete ? state.handleDelete : undefined}
        onRefresh={state.refetch}
        pagination={{
          page: urlState.page,
          pageSize: urlState.perPage,
          total: state.data?.meta?.total ?? 0,
          onPageChange: urlState.setPage,
          onPageSizeChange: urlState.setPageSize,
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
