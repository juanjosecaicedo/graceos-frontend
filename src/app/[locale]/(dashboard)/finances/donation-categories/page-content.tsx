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
import { getDonationCategorySchema, DonationCategoryFormData } from "@/modules/donation-categories/validations"
import { useDonationCategories } from "@/modules/donation-categories/hooks/useDonationCategoriesQueries"
import { useDonationCategoriesMutations } from "@/modules/donation-categories/hooks/useDonationCategoriesMutations"
import type { Filters, DonationCategoryResource } from "@/modules/donation-categories/types"
import { getDonationCategoryColumns } from "@/modules/donation-categories/components/donation-category-columns"
import { DonationCategoryDialog } from "@/modules/donation-categories/components/donation-category-dialog"
import { DonationCategoryToolbar } from "@/modules/donation-categories/components/donation-category-toolbar"

const SCHEMA = {} as const

function DonationCategoriesContent() {
  const { t } = useTranslation()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<DonationCategoryResource | null>(null)
  const urlState = useTableUrlState({ schema: SCHEMA, defaultPage: 1, defaultPageSize: 10 })
  const filters: Filters = useMemo(
    () => ({ page: urlState.page, perPage: urlState.perPage, ...(urlState.search && { search: urlState.search }) }),
    [urlState.page, urlState.perPage, urlState.search]
  )
  const permissions = usePermissions()
  const { setBreadcrumbs } = useBreadcrumbs()
  const { data, isLoading, refetch } = useDonationCategories(filters)
  const { create, update, destroy, isLoading: isMutating } = useDonationCategoriesMutations()

  const form = useForm<DonationCategoryFormData>({
    resolver: zodResolver(getDonationCategorySchema(t)),
    defaultValues: { name: "", description: "", color: "#3B82F6" },
  })

  useEffect(() => {
    setBreadcrumbs([
      { label: t("donation_categories.breadcrumb_donations"), href: "/finances/donations" },
      { label: t("donation_categories.breadcrumb_categories") },
    ])
  }, [setBreadcrumbs, t])

  const onSubmit = (formData: DonationCategoryFormData) => {
    const payload = { name: formData.name, description: formData.description, color: formData.color }
    const opts = { onSuccess: () => { setIsDialogOpen(false); setSelectedCategory(null); form.reset() } }
    if (!selectedCategory) create.mutate(payload, opts)
    else update.mutate({ id: selectedCategory.id, ...payload }, opts)
  }

  return (
    <>
      <DataTable
        columns={getDonationCategoryColumns(t)}
        data={data?.data ?? []}
        searchKey="attributes.name"
        searchPlaceholder={t("donation_categories.search_placeholder")}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        onResetFilters={urlState.resetFilters}
        loading={isLoading || isMutating}
        onEdit={permissions.hasPermission("edit_donation_categories") ? (cat) => {
          setSelectedCategory(cat)
          form.reset({ name: cat.attributes.name, description: cat.attributes.description ?? "", color: cat.attributes.color })
          setIsDialogOpen(true)
        } : undefined}
        onDelete={permissions.hasPermission("delete_donation_categories") ? (id) => destroy.mutate(id) : undefined}
        onRefresh={() => refetch()}
        pagination={{
          page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total ?? 0,
          onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize,
        }}
        toolbar={<DonationCategoryToolbar onNew={() => { setSelectedCategory(null); form.reset(); setIsDialogOpen(true) }} t={t} />}
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t("donation_categories.empty_message")}
        showConfirmOnDelete={true}
      />
      <DonationCategoryDialog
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

export default function DonationCategoriesPage() {
  return <ProtectedRoute requiredPermissions={["view_donation_categories"]}><DonationCategoriesContent /></ProtectedRoute>
}
