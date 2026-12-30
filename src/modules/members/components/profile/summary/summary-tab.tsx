"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useMemberSummary } from "../../../hooks/useMemberProfileQueries";
import type { MemberAttributes } from "../../../types/members";
import type { OpenForm } from "../member-profile";
import { CareCard } from "./care-card";
import { ContactCard } from "./contact-card";
import { EmergencyCard } from "./emergency-card";
import { FaithJourneyCard } from "./faith-journey-card";
import { FamilyCard } from "./family-card";
import { ParticipationCard } from "./participation-card";

interface SummaryTabProps {
  memberId: string;
  attrs: MemberAttributes;
  openForm: OpenForm;
  onOpenForm: (form: OpenForm) => void;
}

export function SummaryTab({ memberId, attrs, openForm, onOpenForm }: SummaryTabProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useMemberSummary(memberId);
  const summary = data?.data.attributes;
  const formProps = (form: Exclude<OpenForm, null>) => ({
    isOpen: openForm === form,
    onOpenChange: (open: boolean) => onOpenForm(open ? form : null),
  });

  return (
    <div className="grid items-start gap-5 lg:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-2">
        <FaithJourneyCard memberId={memberId} attrs={attrs} />
        {isLoading && <Skeleton className="h-32 rounded-xl" />}
        {isError && <p role="alert" className="text-sm text-muted-foreground">{t("members.profile.summary_error")}</p>}
        {summary?.participation && (
          <ParticipationCard name={attrs.first_name} participation={summary.participation} teams={summary.teams} />
        )}
        {summary?.care && <CareCard care={summary.care} />}
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        <ContactCard attrs={attrs} />
        <EmergencyCard memberId={memberId} attrs={attrs} {...formProps("emergency")} />
        <FamilyCard memberId={memberId} attrs={attrs} {...formProps("family")} />
      </div>
    </div>
  );
}
