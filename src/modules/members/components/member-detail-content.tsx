"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMember } from "@/modules/members/hooks/useMembersQueries";
import { useTranslation } from "@/context/i18n-context";
import { MemberDetailSidebar } from "./member-detail-sidebar";
import { MemberDetailTabs } from "./member-detail-tabs";

interface Props {
  memberId: string;
}

export function MemberDetailContent({ memberId }: Props) {
  const { t } = useTranslation();
  const { data, isLoading } = useMember(memberId);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6 space-y-3">
              <Skeleton className="h-16 w-16 rounded-full mx-auto" />
              <Skeleton className="h-5 w-3/4 mx-auto" />
              <Skeleton className="h-4 w-1/2 mx-auto" />
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  const member = data?.data;
  if (!member) {
    return (
      <p className="text-center text-muted-foreground py-10">
        {t("members.detail.not_found")}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <MemberDetailSidebar memberId={memberId} attrs={member.attributes} />
      <MemberDetailTabs memberId={memberId} attrs={member.attributes} />
    </div>
  );
}
