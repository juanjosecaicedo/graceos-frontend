"use client"

import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { DataTable } from "@/components/data-table"
import { usePermissions } from "@/components/auth/permission-guard"
import { useBreadcrumbs } from "@/context/BreadcrumbContext"
import { useTranslation } from "@/context/i18n-context"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { expenseCategorySchema } from "@/modules/expenses/validations"
import { useExpenseCategories } from "@/modules/expense-categories/hooks/useExpenseCategoriesQueries"
import { useExpenseCategoriesMutations } from "@/modules/expense-categories/hooks/useExpenseCategoriesMutations"
import type { Filters, ExpenseCategoryResource } from "@/modules/expense-categories/types"
import { getExpenseCategoryColumns } from "@/modules/expense-categories/components/expense-category-columns"
import { ExpenseCategoryDialog } from "@/modules/expense-categories/components/expense-category-dialog"
import { ExpenseCategoryToolbar } from "@/modules/expense-categories/components/expense-category-toolbar"

type FormInput = z.input<typeof expenseCategorySchema>
type FormOutput = z.output<typeof expenseCategorySchema>
const SCHEMA = {} as const

function ExpenseCategoriesContent() {
  const { t } = useTranslation()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategoryResource | null>(null)
  const urlState = useTableUrlState({ schema: SCHEMA, defaultPage: 1, defaultPageSize: 15, allowedPageSizes: [5, 10, 15, 25, 50] })
  const filters: Filters = useMemo(
    () => ({ page: urlState.page, perPage: urlState.perPage, ...(urlState.search && { search: urlState.search }) }),
    [urlState.page, urlState.perPage, urlState.search]
  )
  const permissions = usePermissions()
  const { setBreadcrumbs } = useBreadcrumbs()
  const { data, isLoading, refetch } = useExpenseCategories(filters)
  const { create, update, destroy, isLoading: isMutating } = useExpenseCategoriesMutations()
  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(expenseCategorySchema),
    defaultValues: { name: "", description: "", color: "#3B82F6" },
  })

  useEffect(() => {
    setBreadcrumbs([{ label: t("expense_categories.breadcrumb_expenses"), href: "/finances/expenses" }, { label: t("expense_categories.breadcrumb_categories") }])
  }, [setBreadcrumbs, t])

  const onSubmit = (formData: FormOutput) => {
    const payload = { name: formData.name, description: formData.description, color: formData.color }
    const opts = { onSuccess: () => { setIsDialogOpen(false); setSelectedCategory(null); form.reset() } }
    if (!selectedCategory) create.mutate(payload, opts)
    else update.mutate({ id: selectedCategory.id, ...payload }, opts)
  }

  return (
    <>
      <DataTable
        columns={getExpenseCategoryColumns(t)}
        data={data?.data ?? []}
        searchKey="attributes.name"
        searchPlaceholder={t("expense_categories.search_placeholder")}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        onResetFilters={urlState.resetFilters}
        loading={isLoading || isMutating}
        onEdit={permissions.hasPermission("edit_expense_categories") ? (cat) => {
          setSelectedCategory(cat)
          form.reset({ name: cat.attributes.name, description: cat.attributes.description ?? "", color: cat.attributes.color })
          setIsDialogOpen(true)
        } : undefined}
        onDelete={permissions.hasPermission("delete_expense_categories") ? (id) => destroy.mutate(id) : undefined}
        onRefresh={() => refetch()}
        pagination={{
          page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total ?? 0,
          onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize,
        }}
        toolbar={<ExpenseCategoryToolbar onNew={() => { setSelectedCategory(null); form.reset(); setIsDialogOpen(true) }} t={t} />}
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t("expense_categories.empty_message")}
        showConfirmOnDelete={true}
      />
      <ExpenseCategoryDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        selectedCategory={selectedCategory}
        form={form}
        onSubmit={onSubmit}
        isPending={form.formState.isSubmitting || isMutating}
        t={t}
      />
    </>
  )
}

export default function ExpenseCategoriesPage() {
  return <ProtectedRoute requiredPermissions={["view_expense_categories"]}><ExpenseCategoriesContent /></ProtectedRoute>
}
