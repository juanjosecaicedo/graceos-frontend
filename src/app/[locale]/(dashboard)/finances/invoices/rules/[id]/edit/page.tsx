import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import EditRuleForm from "@/modules/invoices/components/edit-rule-form";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("page_titles.invoice_rules_edit", {}, locale),
  };
}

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
