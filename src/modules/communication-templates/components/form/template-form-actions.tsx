"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";

interface TemplateFormActionsProps {
  mode: "create" | "edit";
  isPending: boolean;
  onCancel: () => void;
}

export function TemplateFormActions({
  mode,
  isPending,
  onCancel,
}: TemplateFormActionsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex justify-end gap-2 pt-4 border-t border-border/60">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onCancel}
        disabled={isPending}
      >
        {t("communication_templates.form.btn_cancel")}
      </Button>
      <Button type="submit" size="sm" disabled={isPending}>
        {isPending && <Spinner data-icon="inline-start" />}
        {isPending
          ? t("communication_templates.form.btn_saving")
          : mode === "edit"
            ? t("communication_templates.form.btn_update")
            : t("communication_templates.form.btn_create")}
      </Button>
    </div>
  );
}

