'use client'

import {LayoutPage} from "@/app/[locale]/(dashboard)/layoutPage";
import IncomesContent from "@/modules/incomes/components/Incomes-content";

export default function IncomesPage() {
  return (
    <LayoutPage
      breadcrumbs={[{label: 'Ingresos'}]}
      permission_view={'view_incomes'}
      title="Ingresos"
      description="Aquí puedes ver los ingresos registrados.">
      <IncomesContent/>
    </LayoutPage>
  )
}