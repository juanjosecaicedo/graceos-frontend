import type { ComponentType } from "react";
import { Bug, Lightbulb, MessageCircle } from "lucide-react";
import type { FeedbackType } from "../validations/feedbackValidation";

export interface FeedbackTypeOption {
  id: FeedbackType;
  labelKey: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  color: string;
  activeClass: string;
}

export const FEEDBACK_TYPES: FeedbackTypeOption[] = [
  {
    id: "bug_report",
    labelKey: "feedback.types.bug_report",
    icon: Bug,
    color: "text-rose-500",
    activeClass: "border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400",
  },
  {
    id: "feature_idea",
    labelKey: "feedback.types.feature_idea",
    icon: Lightbulb,
    color: "text-amber-500",
    activeClass: "border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400",
  },
  {
    id: "general",
    labelKey: "feedback.types.general",
    icon: MessageCircle,
    color: "text-blue-500",
    activeClass: "border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400",
  },
];

