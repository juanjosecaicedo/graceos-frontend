"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  isSubmitting: boolean;
  mode: "create" | "edit";
  onCancel: () => void;
}

export function PastorFormActions({ isSubmitting, mode, onCancel }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex gap-3 justify-end">
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        disabled={isSubmitting}
      >
        {t("pastors.form.cancel")}
      </Button>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {mode === "create" ? t("pastors.form.create") : t("pastors.form.save")}
      </Button>
    </div>
  );
}

