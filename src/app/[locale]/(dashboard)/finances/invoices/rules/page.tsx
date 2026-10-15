import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import InvoiceRulesContent from "@/modules/invoices/components/invoice-rules-content";

export default function InvoiceRulesPage() {
  return (
    <LayoutPage
      breadcrumbs={[
        { label: 'Facturas', href: '/finances/invoices' },
        { label: 'Reglas' }
      ]}
      permission_view={'view_invoices'}
      title="Reglas de Facturación"
      description="Configura reglas automáticas para la generación de facturas.">
      <InvoiceRulesContent />
    </LayoutPage>
  )
}
