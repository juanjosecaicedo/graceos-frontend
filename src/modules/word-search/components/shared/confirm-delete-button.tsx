"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { AlertConfirm } from "@/components/alert-confirm";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  message: string;
  onConfirm: () => void;
  disabled?: boolean;
}

/** Icon button that asks before deleting. */
export function ConfirmDeleteButton({ message, onConfirm, disabled }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button" variant="ghost" size="icon" disabled={disabled}
        aria-label={t("common.delete")} onClick={() => setOpen(true)}
      >
        <Trash2 />
      </Button>
      <AlertConfirm
        open={open}
        title={t("word_search.confirm.title")}
        message={message}
        confirmText={t("common.delete")}
        cancelText={t("common.cancel")}
        onCancel={() => setOpen(false)}
        onConfirm={() => { setOpen(false); onConfirm(); }}
      />
    </>
  );
}
