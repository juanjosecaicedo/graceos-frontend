"use client";

// Payment form — will be implemented when the payment API endpoints are added

interface PaymentFormProps {
  eventCollectionId: number;
  onSuccess?: () => void;
}

export function PaymentForm({ eventCollectionId: _eventCollectionId }: PaymentFormProps) {
  return (
    <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
      Gestión de pagos próximamente
    </div>
  );
}
