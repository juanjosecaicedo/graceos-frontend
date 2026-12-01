"use client";

import { Button } from "@/components/ui/button";
import { Plus, Wallet } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  onCreateClick: () => void;
}

export function PaymentTableEmpty({ onCreateClick }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center justify-center h-48 rounded-lg border border-dashed gap-3">
      <Wallet className="size-10 text-muted-foreground" aria-hidden="true" />
      <div className="text-center">
        <p className="text-sm font-medium">{t("eventCollections.payments.empty")}</p>
        <p className="text-xs text-muted-foreground">{t("eventCollections.payments.empty_desc")}</p>
      </div>
      <Button size="sm" variant="outline" onClick={onCreateClick}>
        <Plus data-icon="inline-start" aria-hidden="true" />
        {t("eventCollections.payments.new")}
      </Button>
    </div>
  );
}
