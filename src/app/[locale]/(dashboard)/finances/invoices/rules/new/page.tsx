import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import NewRuleForm from "@/modules/invoices/components/new-rule-form";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("page_titles.invoice_rules_create", {}, locale),
  };
}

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
