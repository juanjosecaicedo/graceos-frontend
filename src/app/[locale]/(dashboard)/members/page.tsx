'use client'

import { MembersContent } from "@/modules/members/components/members-content"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"

export default function MembersPage() {
  return (
    <LayoutPage
      breadcrumbs={[
        { label: 'Miembros' },
      ]}
      permission_view={'view_members'}
      title="Miembros"
      description="Gestión completa de miembros de la iglesia"
    >
      <MembersContent />
    </LayoutPage>
  )
}
