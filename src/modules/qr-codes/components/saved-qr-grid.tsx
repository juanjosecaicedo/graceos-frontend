"use client";

import { QrCodeResource } from "@/modules/qr-codes/types";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SavedQrCard } from "./saved-qr-card";
import { SavedQrLoadingSkeleton, SavedQrEmptyState } from "./saved-qr-skeletons";

interface SavedQrGridProps {
  qr_codes: QrCodeResource[];
  is_loading: boolean;
  on_load: (qr: QrCodeResource) => void;
  on_edit: (qr: QrCodeResource) => void;
  on_delete: (id: string) => void;
}

export function SavedQrGrid({
  qr_codes,
  is_loading,
  on_load,
  on_edit,
  on_delete,
}: SavedQrGridProps) {
  if (is_loading) {
    return <SavedQrLoadingSkeleton />;
  }

  if (qr_codes.length === 0) {
    return <SavedQrEmptyState />;
  }

  const handleDownload = (qr: QrCodeResource) => {
    if (!qr.attributes.qr_code) return;
    const link = document.createElement("a");
    link.href = qr.attributes.qr_code;
    link.download = `${qr.attributes.name}.png`;
    link.click();
  };

  return (
    <TooltipProvider>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {qr_codes.map((qr) => (
          <SavedQrCard
            key={qr.id}
            qr={qr}
            on_load={on_load}
            on_edit={on_edit}
            on_delete={on_delete}
            on_download={handleDownload}
          />
        ))}
      </div>
    </TooltipProvider>
  );
}
