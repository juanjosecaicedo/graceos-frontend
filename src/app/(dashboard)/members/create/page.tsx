'use client'

import { LayoutPage } from "../../layoutPage"
import { MemberCreateContent } from "@/modules/members/components/member-create-content"

export default function CreateMemberPage() {
  return (
    <LayoutPage
      breadcrumbs={[{ href: '/members', label: 'Miembros' }, { label: 'Nuevo Miembro' }]}
      permission_view={'create_members'}
      title="Nuevo Miembro"
      description="Registra un nuevo miembro de la iglesia"
      backUrl="/members">
      <MemberCreateContent />
    </LayoutPage>
  )
}
