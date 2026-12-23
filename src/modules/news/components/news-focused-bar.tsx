"use client";

import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

export function NewsFocusedBar({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();

  return (
    <Button type="button" variant="outline" className="h-10 self-start" onClick={onBack}>
      <ArrowLeft data-icon="inline-start" />
      {t("news.back_to_feed")}
    </Button>
  );
}
