"use client";

import { LayoutPage } from "../../layoutPage";
import { MemberCreateContent } from "@/modules/members/components/member-create-content";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function CreateMemberPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/members", label: t("members.title") },
        { label: t("members.create.title") },
      ]}
      permission_view={PERMISSIONS.MEMBERS.CREATE}
      title={t("members.create.title")}
      description={t("members.create.description")}
      backUrl="/members"
    >
      <MemberCreateContent />
    </LayoutPage>
  );
}
