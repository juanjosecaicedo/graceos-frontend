"use client"

import { useMemo } from "react"
import { DataTable } from "@/components/data-table"
import { usePermissions } from "@/components/auth/permission-guard"
import { SiigoIdentificationDialog } from "@/components/finances/siigo-identification-dialog"
import { getExpenseColumns } from "./expense-columns"
import { ExpensesCustomActions } from "./expenses-custom-actions"
import { ExpensesToolbar } from "./expenses-toolbar"
import { useExpensesContentState } from "./useExpensesContentState"
import { useSettings } from "@/context/settings-context"
import { useTranslation } from "@/context/i18n-context"

export default function ExpensesContent() {
  const { t, locale } = useTranslation()
  const { get } = useSettings()
  const billingSoftware = get<string>("finance_billing_software")
  const permissions = usePermissions()
  const columns = useMemo(() => getExpenseColumns(t, locale), [t, locale])

  const {
    isDialogOpen,
    setIsDialogOpen,
    selectedExpense,
    setSelectedExpense,
    siigoTargetExpense,
    setSiigoTargetExpense,
    sendingSiigo,
    urlState,
    data,
    expenseCategories,
    isLoading,
    refetch,
    destroy,
    form,
    onSubmit,
    handleEdit,
    handleSendToSiigo,
  } = useExpensesContentState(t)

  return (
    <>
      <DataTable
        columns={columns}
        data={data?.data ?? []}
        searchKey="attributes.name"
        searchPlaceholder={t("expenses.table.search_placeholder")}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        filters={[]}
        onResetFilters={urlState.resetFilters}
        loading={isLoading}
        onEdit={permissions.hasPermission("edit_expenses") ? handleEdit : undefined}
        onDelete={permissions.hasPermission("delete_expenses") ? (id) => destroy.mutate(id) : undefined}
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
          <ExpensesToolbar
            isDialogOpen={isDialogOpen}
            setIsDialogOpen={setIsDialogOpen}
            form={form}
            onSubmit={onSubmit}
            selectedExpense={selectedExpense}
            onReset={() => { setSelectedExpense(null); form.reset({}) }}
            expenseCategories={expenseCategories}
            t={t}
          />
        }
        actions={(exp) => (
          <ExpensesCustomActions
            expense={exp}
            billingSoftware={billingSoftware}
            onSendToSiigo={setSiigoTargetExpense}
            t={t}
          />
        )}
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t("expenses.table.empty_message")}
        showConfirmOnDelete={true}
      />
      <SiigoIdentificationDialog
        open={Boolean(siigoTargetExpense)}
        onOpenChange={(open) => !open && setSiigoTargetExpense(null)}
        mode="supplier"
        isPending={sendingSiigo}
        onConfirm={handleSendToSiigo}
      />
    </>
  )
}
