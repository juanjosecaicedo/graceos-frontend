"use client"

import { useMemo } from "react"
import { usePermissions } from "@/components/auth/permission-guard"
import { DataTable } from "@/components/data-table"
import { SiigoIdentificationDialog } from "@/components/finances/siigo-identification-dialog"
import { IncomeStatsCards } from "./stats/income-stats-cards"
import { getIncomeColumns } from "./income-columns"
import { IncomesCustomActions } from "./incomes-custom-actions"
import { IncomesToolbar } from "./incomes-toolbar"
import { useIncomesContentState } from "./useIncomesContentState"
import { useSettings } from "@/context/settings-context"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"

export default function IncomesContent() {
  const { t, locale } = useTranslation()
  const { get } = useSettings()
  const billingSoftware = get<string>("finance_billing_software")
  const permissions = usePermissions()
  const columns = useMemo(() => getIncomeColumns(t, locale), [t, locale])

  const {
    isDialogOpen,
    setIsDialogOpen,
    selectedIncome,
    setSelectedIncome,
    siigoTargetIncome,
    setSiigoTargetIncome,
    sendingSiigo,
    filtersData,
    urlState,
    data,
    incomeCategories,
    isLoading,
    refetch,
    destroy,
    form,
    onSubmit,
    handleEdit,
    handleSendToSiigo,
  } = useIncomesContentState(t)

  return (
    <div>
      <IncomeStatsCards churchId={filtersData.church_id} />
      <DataTable
        columns={columns}
        data={data?.data ?? []}
        searchKey="attributes.name"
        searchPlaceholder={t("incomes.table.search_placeholder")}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        filters={[]}
        onResetFilters={urlState.resetFilters}
        loading={isLoading}
        onEdit={permissions.hasPermission(PERMISSIONS.INCOMES.EDIT) ? handleEdit : undefined}
        onDelete={permissions.hasPermission(PERMISSIONS.INCOMES.DELETE) ? (id) => destroy.mutate(id) : undefined}
        onRefresh={refetch}
        pagination={{
          page: urlState.page,
          pageSize: urlState.perPage,
          total: data?.meta?.total ?? 0,
          onPageChange: urlState.setPage,
          onPageSizeChange: urlState.setPageSize,
        }}
        churchValue={urlState.filters.church_id ?? null}
        onChangeChurch={(cId) => urlState.setFilter("church_id", cId ?? undefined)}
        toolbar={
          <IncomesToolbar
            isDialogOpen={isDialogOpen}
            setIsDialogOpen={setIsDialogOpen}
            form={form}
            onSubmit={onSubmit}
            selectedIncome={selectedIncome}
            onReset={() => { setSelectedIncome(null); form.reset() }}
            incomeCategories={incomeCategories}
            t={t}
          />
        }
        actions={billingSoftware === "siigo" ? (inc) => (
          <IncomesCustomActions income={inc} onSendToSiigo={setSiigoTargetIncome} t={t} />
        ) : undefined}
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t("incomes.table.empty_message")}
        showConfirmOnDelete={true}
      />
      <SiigoIdentificationDialog
        open={Boolean(siigoTargetIncome)}
        onOpenChange={(open) => !open && setSiigoTargetIncome(null)}
        mode="customer"
        defaultIdentification={siigoTargetIncome?.attributes.memeber?.data?.document_number ?? ""}
        isPending={sendingSiigo}
        onConfirm={handleSendToSiigo}
      />
    </div>
  )
}
