'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import InvoicesContent from "@/modules/invoices/components/invoices-content";

export default function InvoicesPage() {
  return (
    <LayoutPage
      breadcrumbs={[{ label: 'Facturas' }]}
      permission_view={'view_invoices'}
      title="Facturas"
      description="Aquí puedes ver y gestionar las facturas.">
      <InvoicesContent />
    </LayoutPage>
  )
}
