"use client";

import { useParams } from "next/navigation";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { MemberEditContent } from "@/modules/members/components/member-edit-content";
import { useMember } from "@/modules/members/hooks/useMembersQueries";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function EditMemberPage() {
  const params = useParams();
  const memberId = params.id as string;
  const { t } = useTranslation();
  const { data } = useMember(memberId);
  const member = data?.data;

  const memberName = member
    ? `${member.attributes.first_name} ${member.attributes.last_name}`
    : t("members.edit.title");

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/members", label: t("members.title") },
        { label: memberName },
      ]}
      permission_view={PERMISSIONS.MEMBERS.EDIT}
      title={t("members.edit.title")}
      description={t("members.edit.description")}
      backUrl="/members"
    >
      <MemberEditContent memberId={memberId} />
    </LayoutPage>
  );
}
