import { Suspense } from "react";
import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { Skeleton } from "@/components/ui/skeleton";
import InvoiceRulesContent from "@/modules/invoices/components/invoice-rules-content";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("page_titles.invoice_rules", {}, locale),
  };
}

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
      <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-xl" />}>
        <InvoiceRulesContent />
      </Suspense>
    </LayoutPage>
  )
}
