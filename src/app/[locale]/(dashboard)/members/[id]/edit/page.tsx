'use client'

import { useParams } from "next/navigation"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { MemberEditContent } from "@/modules/members/components/member-edit-content"
import { useMember } from "@/modules/members/hooks/useMembersQueries"

export default function EditMemberPage() {
  const params = useParams()
  const memberId = params.id as string
  const { data } = useMember(memberId)
  const member = data?.data

  const memberName = member ? `${member.attributes.first_name} ${member.attributes.last_name}` : "Editar Miembro"

  return (
    <LayoutPage
      breadcrumbs={[
        { href: '/members', label: 'Miembros' },
        { label: memberName }
      ]}
      permission_view={'edit_members'}
      title="Editar Miembro"
      description="Actualiza la información del miembro en los siguientes pasos"
      backUrl="/members"
    >
      <MemberEditContent memberId={memberId} />
    </LayoutPage>
  )
}
