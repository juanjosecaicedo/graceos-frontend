"use client";

import { MessageSquare, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import { FEEDBACK_MAX_LENGTH, type FeedbackType } from "../validations/feedbackValidation";
import { FeedbackTypeSelector } from "./feedback-type-selector";
import { FeedbackSuccessState } from "./feedback-success-state";

interface Props {
  open: boolean;
  onClose: () => void;
  type: FeedbackType;
  setType: (type: FeedbackType) => void;
  message: string;
  setMessage: (msg: string) => void;
  sent: boolean;
  isPending: boolean;
  canSubmit: boolean;
  onSubmit: () => void;
}

export function FeedbackFormPanel({
  open, onClose, type, setType, message, setMessage, sent, isPending, canSubmit, onSubmit,
}: Props) {
  const { t } = useTranslation();
  const remaining = FEEDBACK_MAX_LENGTH - message.length;

  return (
    <div
      id="feedback-panel" role="dialog" aria-modal="false" aria-labelledby="feedback-panel-title"
      aria-hidden={!open} inert={!open}
      onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }}
      className={cn(
        "w-[340px] rounded-2xl border bg-background shadow-2xl transition-all duration-300 ease-out origin-bottom-right",
        open ? "opacity-100 scale-100 translate-y-0 pointer-events-auto" : "opacity-0 scale-95 translate-y-2 pointer-events-none",
      )}
    >
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="size-4 text-primary" aria-hidden />
          <span id="feedback-panel-title" className="font-semibold text-sm">{t("feedback.title")}</span>
        </div>
        <Button variant="ghost" size="icon" className="size-7 rounded-full" onClick={onClose} aria-label={t("feedback.close_panel_aria")}>
          <X className="size-4" aria-hidden />
        </Button>
      </div>

      <div className="px-5 pb-5">
        {sent ? (
          <FeedbackSuccessState />
        ) : (
          <div className="flex flex-col gap-4">
            <FeedbackTypeSelector type={type} setType={setType} />
            <div className="relative">
              <label htmlFor="feedback-message" className="sr-only">{t("feedback.message_label")}</label>
              <Textarea
                id="feedback-message" value={message} maxLength={FEEDBACK_MAX_LENGTH} disabled={isPending}
                onChange={(e) => setMessage(e.target.value.slice(0, FEEDBACK_MAX_LENGTH))}
                placeholder={t("feedback.placeholder")} className="min-h-[110px] resize-none pr-3 pb-6 text-sm"
              />
              <span className={cn("absolute bottom-2 right-3 text-[10px] tabular-nums", remaining < 100 ? "text-rose-500" : "text-muted-foreground/60")}>
                {remaining}/{FEEDBACK_MAX_LENGTH}
              </span>
            </div>
            <Button type="button" onClick={onSubmit} disabled={!canSubmit} className="w-full gap-2" size="sm">
              {isPending ? (
                <>
                  <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  {t("feedback.sending")}
                </>
              ) : (
                <>
                  <Send className="size-3.5" data-icon="inline-start" aria-hidden />
                  {t("feedback.submit")}
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

