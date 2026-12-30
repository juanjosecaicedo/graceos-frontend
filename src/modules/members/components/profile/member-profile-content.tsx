"use client";

import { useTranslation } from "@/context/i18n-context";
import { useMember } from "../../hooks/useMembersQueries";
import { MemberProfile } from "./member-profile";
import { MemberProfileSkeleton } from "./member-profile-skeleton";

export function MemberProfileContent({ memberId }: { memberId: string }) {
  const { t } = useTranslation();
  const { data, isLoading } = useMember(memberId);

  if (isLoading) return <MemberProfileSkeleton />;
  if (!data?.data) {
    return <p className="py-10 text-center text-muted-foreground">{t("members.detail.not_found")}</p>;
  }

  return <MemberProfile key={memberId} memberId={memberId} attrs={data.data.attributes} />;
}
