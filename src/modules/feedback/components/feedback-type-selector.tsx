"use client";

import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import { FEEDBACK_TYPES } from "./feedback-types";
import type { FeedbackType } from "../validations/feedbackValidation";

interface Props {
  type: FeedbackType;
  setType: (type: FeedbackType) => void;
}

export function FeedbackTypeSelector({ type, setType }: Props) {
  const { t } = useTranslation();

  return (
    <div role="group" aria-label={t("feedback.type_group_aria")} className="flex gap-2">
      {FEEDBACK_TYPES.map((option) => {
        const Icon = option.icon;
        const isActive = type === option.id;
        const label = t(option.labelKey);

        return (
          <button
            key={option.id}
            type="button"
            onClick={() => setType(option.id)}
            className={cn(
              "flex flex-1 flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5",
              "text-xs font-medium transition-all duration-150",
              "hover:bg-muted/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
              isActive ? option.activeClass : "border-border text-muted-foreground bg-transparent",
            )}
            aria-pressed={isActive}
            aria-label={t("feedback.type_option_aria", { type: label })}
          >
            <Icon className={cn("size-4", isActive ? "" : option.color)} aria-hidden />
            {label}
          </button>
        );
      })}
    </div>
  );
}

