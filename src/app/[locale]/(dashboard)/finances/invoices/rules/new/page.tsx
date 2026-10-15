import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import NewRuleForm from "@/modules/invoices/components/new-rule-form";

export default function NewRulePage() {
  return (
    <LayoutPage
      breadcrumbs={[
        { label: 'Facturas', href: '/finances/invoices' },
        { label: 'Reglas', href: '/finances/invoices/rules' },
        { label: 'Nueva' }
      ]}
      permission_view={'create_invoices'}
      title="Nueva Regla"
      description="Crea una nueva regla de facturación automática">
      <NewRuleForm />
    </LayoutPage>
  )
}
