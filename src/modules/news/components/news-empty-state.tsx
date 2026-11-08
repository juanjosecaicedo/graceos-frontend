"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { Newspaper, Plus } from "lucide-react";

interface NewsEmptyStateProps {
  hasFilters: boolean;
}

export function NewsEmptyState({ hasFilters }: NewsEmptyStateProps) {
  const { t, locale } = useTranslation();

  return (
    <Card className="p-8 text-center border-dashed">
      <div className="size-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
        <Newspaper className="size-6 text-muted-foreground" />
      </div>
      <h3 className="font-bold text-base text-foreground mb-1">
        {t("news.empty.title")}
      </h3>
      <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-4">
        {hasFilters ? t("news.empty.filtered") : t("news.empty.blank")}
      </p>
      <Button asChild size="sm">
        <Link href={`/${locale}/news/crear`}>
          <Plus data-icon="inline-start" />
          {t("news.form.btn_new")}
        </Link>
      </Button>
    </Card>
  );
}

