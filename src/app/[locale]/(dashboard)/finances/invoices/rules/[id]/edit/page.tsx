import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import EditRuleForm from "@/modules/invoices/components/edit-rule-form";

export default function EditRulePage() {
  return (
    <LayoutPage
      breadcrumbs={[
        { label: 'Facturas', href: '/finances/invoices' },
        { label: 'Reglas', href: '/finances/invoices/rules' },
        { label: 'Editar' }
      ]}
      permission_view={'edit_invoices'}
      title="Editar Regla"
      description="Modifica la regla de facturación automática">
      <EditRuleForm />
    </LayoutPage>
  )
}
