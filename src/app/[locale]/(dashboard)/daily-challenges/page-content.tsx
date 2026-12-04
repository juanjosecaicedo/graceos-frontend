"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { AiGeneratorDrawer } from "@/modules/daily-challenges/components/ai/ai-generator-drawer";
import DailyChallengesContent from "@/modules/daily-challenges/components/daily-challenges-content";
import { LayoutPage } from "../layoutPage";

export default function DailyChallengesPageContent() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      title={t("daily_challenges.title")}
      description={t("daily_challenges.description")}
      permission_view={PERMISSIONS.DAILY_CHALLENGES.VIEW}
      breadcrumbs={[{ label: t("daily_challenges.list.breadcrumb"), href: "/daily-challenges" }]}
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.DAILY_CHALLENGES.CREATE]}>
          <div className="flex flex-wrap gap-2">
            <AiGeneratorDrawer />
            <Button asChild>
              <Link href={`/${locale}/daily-challenges/create`}>
                <Plus data-icon="inline-start" />
                {t("daily_challenges.list.new_button")}
              </Link>
            </Button>
          </div>
        </PermissionGuard>
      }
    >
      <DailyChallengesContent />
    </LayoutPage>
  );
}
