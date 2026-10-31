"use client";

import { useTranslation } from "@/context/i18n-context";

// Payment form — will be implemented when the payment API endpoints are added

export interface PaymentFormProps {
  eventCollectionId: number;
  onSuccess?: () => void;
}

export function PaymentForm(props: PaymentFormProps) {
  void props;
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
      {t("eventCollections.payment.coming_soon")}
    </div>
  );
}
