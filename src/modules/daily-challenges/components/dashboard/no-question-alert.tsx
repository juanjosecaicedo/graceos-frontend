"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export function NoQuestionAlert({ date }: { date: string }) {
  const { t, locale } = useTranslation();
  const { hasPermission } = useAuth();

  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
        {t("daily_challenges.widget.no_question_today")}
        {hasPermission(PERMISSIONS.DAILY_CHALLENGES.CREATE) && (
          <Button size="sm" variant="outline" asChild>
            <Link href={`/${locale}/daily-challenges/create?date=${date}`}>{t("daily_challenges.widget.create_today")}</Link>
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
