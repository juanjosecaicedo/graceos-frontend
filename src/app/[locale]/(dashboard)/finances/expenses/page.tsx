import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import ExpensesContent from "@/modules/expenses/components/expenses-content";

export default function ExpensesPage() {
  return (
    <LayoutPage
      breadcrumbs={[{ label: 'Gastos' }]}
      permission_view={'view_expenses'}
      title="Gastos"
      description="Aquí puedes ver los gastos registrados.">
      <ExpensesContent />
    </LayoutPage>
  )
}