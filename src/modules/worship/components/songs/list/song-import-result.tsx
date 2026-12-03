"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/context/i18n-context";

/** Files that could not be read; the others were imported. */
export function SongImportResult({ invalid, pdfSupported }: { invalid: string[]; pdfSupported: boolean }) {
  const { t } = useTranslation();

  return (
    <Alert variant="destructive">
      <AlertTitle>{t("worship.songs.import.invalid_title", { count: invalid.length })}</AlertTitle>
      <AlertDescription>
        <ul className="list-disc pl-4">
          {invalid.map((name) => <li key={name}>{name}</li>)}
        </ul>
        {!pdfSupported && invalid.some((n) => n.toLowerCase().endsWith(".pdf")) && (
          <p className="mt-2">{t("worship.songs.import.pdf_unavailable")}</p>
        )}
      </AlertDescription>
    </Alert>
  );
}
