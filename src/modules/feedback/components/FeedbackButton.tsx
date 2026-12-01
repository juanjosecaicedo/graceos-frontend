"use client";

import { useState } from "react";
import { useFeedbackMutations } from "../hooks";
import { type FeedbackType } from "../validations/feedbackValidation";
import { FeedbackFormPanel } from "./feedback-form-panel";
import { FeedbackTriggerButton } from "./feedback-trigger-button";

export function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<FeedbackType>("general");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const { create, isPending } = useFeedbackMutations();
  const canSubmit = message.trim().length > 0 && !isPending;

  const handleSubmit = () => {
    if (!canSubmit) return;
    create.mutate(
      { type, message },
      {
        onSuccess: () => {
          setSent(true);
          setTimeout(() => {
            setOpen(false);
            setTimeout(() => {
              setSent(false);
              setMessage("");
              setType("general");
            }, 300);
          }, 2200);
        },
      },
    );
  };

  const handleClose = () => {
    setOpen(false);
    setTimeout(() => {
      if (!sent) return;
      setSent(false);
      setMessage("");
      setType("general");
      create.reset();
    }, 300);
  };

  return (
    <div className="fixed bottom-6 right-6 z-20 flex flex-col items-end gap-3 pointer-events-none">
      <FeedbackFormPanel
        open={open}
        onClose={handleClose}
        type={type}
        setType={setType}
        message={message}
        setMessage={setMessage}
        sent={sent}
        isPending={isPending}
        canSubmit={canSubmit}
        onSubmit={handleSubmit}
      />
      <FeedbackTriggerButton
        open={open}
        onClick={() => (open ? handleClose() : setOpen(true))}
      />
    </div>
  );
}
