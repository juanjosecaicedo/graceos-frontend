"use client";

import { useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { useFeedbackMutations } from "../hooks";
import { FEEDBACK_MAX_LENGTH, type FeedbackType } from "../validations/feedbackValidation";
import { FeedbackSuccessState } from "./feedback-success-state";
import { FeedbackTypeSelector } from "./feedback-type-selector";

interface FeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FeedbackDialog({ open, onOpenChange }: FeedbackDialogProps) {
  const { t } = useTranslation();
  const [type, setType] = useState<FeedbackType>("general");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const { create, isPending } = useFeedbackMutations();
  const canSubmit = message.trim().length > 0 && !isPending;
  const remaining = FEEDBACK_MAX_LENGTH - message.length;

  const resetForm = () => {
    setSent(false);
    setMessage("");
    setType("general");
    create.reset();
  };

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next && sent) {
      setTimeout(resetForm, 250);
    }
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    create.mutate(
      { type, message },
      {
        onSuccess: () => {
          setSent(true);
          setTimeout(() => {
            onOpenChange(false);
            setTimeout(resetForm, 250);
          }, 2200);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[380px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <MessageSquare className="size-4 text-primary" aria-hidden />
            {t("feedback.title")}
          </DialogTitle>
        </DialogHeader>
        {sent ? (
          <FeedbackSuccessState />
        ) : (
          <div className="flex flex-col gap-4">
            <FeedbackTypeSelector type={type} setType={setType} />
            <div className="relative">
              <label htmlFor="feedback-dialog-message" className="sr-only">
                {t("feedback.message_label")}
              </label>
              <Textarea
                id="feedback-dialog-message" value={message} maxLength={FEEDBACK_MAX_LENGTH}
                disabled={isPending} placeholder={t("feedback.placeholder")}
                onChange={(e) => setMessage(e.target.value.slice(0, FEEDBACK_MAX_LENGTH))}
                className="min-h-[110px] resize-none pr-3 pb-6 text-sm"
              />
              <span className={cn("absolute bottom-2 right-3 text-[10px] tabular-nums", remaining < 100 ? "text-rose-500" : "text-muted-foreground/60")}>
                {remaining}/{FEEDBACK_MAX_LENGTH}
              </span>
            </div>
            <Button type="button" onClick={handleSubmit} disabled={!canSubmit} className="w-full gap-2" size="sm">
              {isPending ? (
                <><span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />{t("feedback.sending")}</>
              ) : (
                <><Send className="size-3.5" data-icon="inline-start" aria-hidden />{t("feedback.submit")}</>
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
