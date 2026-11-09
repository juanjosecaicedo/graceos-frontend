"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TriangleAlert } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

export function UploadErrorsAlert({ errors }: { errors: string[] }) {
  const { t } = useTranslation();
  if (errors.length === 0) return null;

  return (
    <Alert variant="destructive">
      <TriangleAlert className="size-4" />
      <AlertTitle>{t("storage_manager.upload_errors")}</AlertTitle>
      <AlertDescription>
        {errors.map((err, i) => (
          <p key={i} className="text-xs">{err}</p>
        ))}
      </AlertDescription>
    </Alert>
  );
}

