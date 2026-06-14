"use client"

import { useTranslation } from "@/context/i18n-context"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { InvoiceForm } from "@/modules/invoices/components/InvoiceForm"

export default function CreateInvoicePage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      breadcrumbs={[
        { label: t("invoices.page.breadcrumbs"), href: "/finances/invoices" },
        { label: t("invoices.page.create_breadcrumb") },
      ]}
      permission_view="create_invoices"
      title={t("invoices.page.create_title")}
      description={t("invoices.page.create_description")}
      backUrl="/finances/invoices"
    >
      <InvoiceForm mode="create" />
    </LayoutPage>
  )
}
