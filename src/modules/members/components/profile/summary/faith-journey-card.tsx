"use client";

import { Check } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import type { MemberAttributes } from "../../../types/members";
import { formatShortDate } from "../../../utils/memberProfile";
import { ProfileSection } from "../profile-section";
import { SpiritualLevelSelect } from "./spiritual-level-select";

export function FaithJourneyCard({ memberId, attrs }: { memberId: string; attrs: MemberAttributes }) {
  const { t, locale } = useTranslation();
  const steps = [
    { key: "decision", done: Boolean(attrs.made_decision), date: attrs.decision_date },
    { key: "membership", done: Boolean(attrs.membership_date), date: attrs.membership_date },
    { key: "baptism", done: attrs.baptized, date: attrs.baptism_date },
  ];

  return (
    <ProfileSection title={t("members.profile.journey.title")}>
      <ol className="flex flex-col gap-3.5 sm:flex-row sm:gap-0">
        {steps.map(({ key, done, date }, index) => (
          <li key={key} className="flex flex-1 gap-3 sm:flex-col sm:gap-2">
            <div className="flex items-center" aria-hidden="true">
              <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", done ? "bg-primary text-primary-foreground" : "border-2 border-dashed border-muted-foreground/50")}>
                {done && <Check className="size-3.5" strokeWidth={3} />}
              </span>
              {index < steps.length - 1 && (
                <span className={cn("hidden h-0.5 flex-1 sm:block", done && steps[index + 1].done ? "bg-primary" : "bg-border")} />
              )}
            </div>
            <div>
              <p className="font-semibold">{t(`members.profile.journey.${key}`)}</p>
              <p className="text-muted-foreground">
                {done ? (date ? formatShortDate(date, locale) : t("members.profile.journey.no_date")) : t("members.profile.not_recorded")}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <SpiritualLevelSelect memberId={memberId} level={attrs.spiritual_level} />
    </ProfileSection>
  );
}
