"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { DataTable } from "@/components/data-table"
import { usePermissions } from "@/components/auth/permission-guard"
import { useBreadcrumbs } from "@/context/BreadcrumbContext"
import { useTranslation } from "@/context/i18n-context"
import { getDonationCategorySchema, DonationCategoryFormData } from "@/modules/donation-categories/validations"
import { useDonationCategories } from "@/modules/donation-categories/hooks/useDonationCategoriesQueries"
import { useDonationCategoriesMutations } from "@/modules/donation-categories/hooks/useDonationCategoriesMutations"
import type { Filters, DonationCategoryResource } from "@/modules/donation-categories/types"
import { getDonationCategoryColumns } from "@/modules/donation-categories/components/donation-category-columns"
import { DonationCategoryDialog } from "@/modules/donation-categories/components/donation-category-dialog"
import { DonationCategoryToolbar } from "@/modules/donation-categories/components/donation-category-toolbar"

function DonationCategoriesContent() {
  const { t } = useTranslation()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<DonationCategoryResource | null>(null)
  const [filters, setFilters] = useState<Filters>({ page: 1, perPage: 10 })
  const [searchTerm, setSearchTerm] = useState("")
  const permissions = usePermissions()
  const { setBreadcrumbs } = useBreadcrumbs()
  const { data, isLoading } = useDonationCategories({ ...filters, ...(searchTerm && { search: searchTerm }) })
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
        loading={isLoading || isMutating}
        onEdit={permissions.hasPermission("edit_donation_categories") ? (cat) => {
          setSelectedCategory(cat)
          form.reset({ name: cat.attributes.name, description: cat.attributes.description ?? "", color: cat.attributes.color })
          setIsDialogOpen(true)
        } : undefined}
        onDelete={permissions.hasPermission("delete_donation_categories") ? (id) => destroy.mutate(id) : undefined}
        onRefresh={() => setFilters((prev) => ({ ...prev }))}
        onSearchChange={setSearchTerm}
        pagination={{
          page: data?.meta?.current_page ?? 1,
          pageSize: data?.meta?.per_page ?? 10,
          total: data?.meta?.total ?? 0,
          onPageChange: (p) => setFilters((prev) => ({ ...prev, page: p })),
          onPageSizeChange: (ps) => setFilters((prev) => ({ ...prev, perPage: ps })),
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
  return (
    <ProtectedRoute requiredPermissions={["view_donation_categories"]}>
      <DonationCategoriesContent />
    </ProtectedRoute>
  )
}
