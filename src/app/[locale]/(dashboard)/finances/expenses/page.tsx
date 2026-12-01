import { Suspense } from "react";
import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { Skeleton } from "@/components/ui/skeleton";
import ExpensesContent from "@/modules/expenses/components/expenses-content";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("page_titles.expenses", {}, locale),
  };
}

export default function ExpensesPage() {
  return (
    <LayoutPage
      breadcrumbs={[{ label: 'Gastos' }]}
      permission_view={'view_expenses'}
      title="Gastos"
      description="Aquí puedes ver los gastos registrados.">
      <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-xl" />}>
        <ExpensesContent />
      </Suspense>
    </LayoutPage>
  )
}