"use client";

import { MessageSquare, X, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  open: boolean;
  onClick: () => void;
}

export function FeedbackTriggerButton({ open, onClick }: Props) {
  const { t } = useTranslation();

  return (
    <Button
      type="button"
      onClick={onClick}
      className={cn(
        "h-auto gap-2.5 rounded-full px-5 py-3 shadow-lg pointer-events-auto transition-all duration-200",
        open ? "bg-muted text-foreground hover:bg-muted/80 border" : "",
      )}
      variant={open ? "outline" : "default"}
      aria-expanded={open}
      aria-controls="feedback-panel"
      aria-label={open ? t("feedback.close_aria") : t("feedback.open_aria")}
    >
      {open ? (
        <>
          <X className="size-4" data-icon="inline-start" aria-hidden />
          <span className="text-sm font-medium">{t("feedback.close")}</span>
        </>
      ) : (
        <>
          <MessageSquare className="size-4" data-icon="inline-start" aria-hidden />
          <span className="text-sm font-medium">{t("feedback.trigger")}</span>
          <ChevronUp className="size-3.5 opacity-60" data-icon="inline-end" aria-hidden />
        </>
      )}
    </Button>
  );
}

