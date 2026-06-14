"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "@/context/i18n-context"
import { useParams, notFound } from "next/navigation"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { InvoiceForm } from "@/modules/invoices/components/InvoiceForm"
import { useInvoiceQuery } from "@/modules/invoices/hooks/useInvoicesQueries"

export default function EditInvoicePage() {
  const { t } = useTranslation()
  const params = useParams()
  const id = params.id as string

  const { data, isLoading, isError } = useInvoiceQuery(id)

  if (isLoading) {
    return (
      <LayoutPage
        breadcrumbs={[
          { label: t("invoices.page.breadcrumbs"), href: "/finances/invoices" },
          { label: t("invoices.page.edit_breadcrumb") },
        ]}
        permission_view="edit_invoices"
        title={t("invoices.page.edit_title")}
        backUrl="/finances/invoices"
      >
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          Cargando factura...
        </div>
      </LayoutPage>
    )
  }

  if (isError || !data?.data) {
    return (
      <LayoutPage
        breadcrumbs={[
          { label: t("invoices.page.breadcrumbs"), href: "/finances/invoices" },
          { label: t("invoices.page.edit_breadcrumb") },
        ]}
        permission_view="edit_invoices"
        title={t("invoices.page.edit_title")}
        backUrl="/finances/invoices"
      >
        <div className="flex items-center justify-center py-12 text-destructive">
          Factura no encontrada.
        </div>
      </LayoutPage>
    )
  }

  const invoice = data.data

  return (
    <LayoutPage
      breadcrumbs={[
        { label: t("invoices.page.breadcrumbs"), href: "/finances/invoices" },
        { label: t("invoices.page.edit_breadcrumb") },
      ]}
      permission_view="edit_invoices"
      title={t("invoices.page.edit_title")}
      description={t("invoices.page.edit_description")}
      backUrl="/finances/invoices"
    >
      <InvoiceForm mode="edit" id={invoice.id} initial_data={invoice.attributes} />
    </LayoutPage>
  )
}
