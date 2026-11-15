"use client"

import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { DataTable } from "@/components/data-table"
import { usePermissions } from "@/components/auth/permission-guard"
import { useBreadcrumbs } from "@/context/BreadcrumbContext"
import { useTranslation } from "@/context/i18n-context"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { incomeCategorySchema, IncomeCategoryFormData } from "@/modules/incomes/validations"
import { useIncomeCategories } from "@/modules/income-categories/hooks/useIncomeCategoriesQueries"
import { useIncomeCategoriesMutations } from "@/modules/income-categories/hooks/useIncomeCategoriesMutations"
import type { Filters, IncomeCategoryResource } from "@/modules/income-categories/types"
import { getIncomeCategoryColumns } from "@/modules/income-categories/components/income-category-columns"
import { IncomeCategoryDialog } from "@/modules/income-categories/components/income-category-dialog"
import { IncomeCategoryToolbar } from "@/modules/income-categories/components/income-category-toolbar"

const SCHEMA = {} as const

function IncomeCategoriesContent() {
  const { t } = useTranslation()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<IncomeCategoryResource | null>(null)
  const urlState = useTableUrlState({ schema: SCHEMA, defaultPage: 1, defaultPageSize: 15, allowedPageSizes: [5, 10, 15, 25, 50] })
  const filters: Filters = useMemo(
    () => ({ page: urlState.page, perPage: urlState.perPage, ...(urlState.search && { search: urlState.search }) }),
    [urlState.page, urlState.perPage, urlState.search]
  )
  const permissions = usePermissions()
  const { setBreadcrumbs } = useBreadcrumbs()
  const { data, isLoading, refetch } = useIncomeCategories(filters)
  const { create, update, destroy, isLoading: isMutating } = useIncomeCategoriesMutations()
  const form = useForm<IncomeCategoryFormData>({
    resolver: zodResolver(incomeCategorySchema),
    defaultValues: { name: "", description: "", color: "#3B82F6", visible: true },
  })

  useEffect(() => {
    setBreadcrumbs([
      { label: t("income_categories.breadcrumb_incomes"), href: "/finances/incomes" },
      { label: t("income_categories.breadcrumb_categories") },
    ])
  }, [setBreadcrumbs, t])

  const onSubmit = (formData: IncomeCategoryFormData) => {
    const payload = { name: formData.name, description: formData.description, color: formData.color }
    const opts = { onSuccess: () => { setIsDialogOpen(false); setSelectedCategory(null); form.reset() } }
    if (!selectedCategory) create.mutate(payload, opts)
    else update.mutate({ id: selectedCategory.id, ...payload }, opts)
  }

  return (
    <>
      <DataTable
        columns={getIncomeCategoryColumns(t)}
        data={data?.data ?? []}
        searchKey="attributes.name"
        searchPlaceholder={t("income_categories.search_placeholder")}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        onResetFilters={urlState.resetFilters}
        loading={isLoading || isMutating}
        onEdit={permissions.hasPermission("edit_income_categories") ? (cat) => {
          setSelectedCategory(cat)
          form.reset({ name: cat.attributes.name, description: cat.attributes.description ?? "", color: cat.attributes.color })
          setIsDialogOpen(true)
        } : undefined}
        onDelete={permissions.hasPermission("delete_income_categories") ? (id) => destroy.mutate(id) : undefined}
        onRefresh={() => refetch()}
        pagination={{
          page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total ?? 0,
          onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize,
        }}
        toolbar={<IncomeCategoryToolbar onNew={() => { setSelectedCategory(null); form.reset(); setIsDialogOpen(true) }} t={t} />}
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t("income_categories.empty_message")}
        showConfirmOnDelete={true}
      />
      <IncomeCategoryDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        selectedCategory={selectedCategory}
        form={form}
        onSubmit={onSubmit}
        isPending={form.formState.isSubmitting || create.isPending || update.isPending}
        t={t}
      />
    </>
  )
}

export default function IncomeCategoriesPage() {
  return <ProtectedRoute requiredPermissions={["view_income_categories"]}><IncomeCategoriesContent /></ProtectedRoute>
}
