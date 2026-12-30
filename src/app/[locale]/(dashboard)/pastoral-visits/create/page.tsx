"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../layoutPage";
import { PastoralVisitForm } from "@/modules/pastoral-visits/components/pastoral-visit-form";
import { usePastoralVisitsMutations } from "@/modules/pastoral-visits/hooks/usePastoralVisits";

export default function CreatePastoralVisitPage() {
  return (
    <Suspense>
      <CreatePastoralVisit />
    </Suspense>
  );
}

function CreatePastoralVisit() {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { create } = usePastoralVisitsMutations();
  const memberId = Number(useSearchParams().get("member_id")) || undefined;

  return (
    <LayoutPage
      title={t("pastoral_visits.create.title")}
      description={t("pastoral_visits.create.description")}
      permission_view={PERMISSIONS.PASTORAL_VISITS.CREATE}
      backUrl="/pastoral-visits"
      breadcrumbs={[
        { label: t("pastoral_visits.list.breadcrumb"), href: "/pastoral-visits" },
        { label: t("pastoral_visits.create.breadcrumb") },
      ]}
    >
      <Card>
        <CardHeader><CardTitle className="text-lg">{t("pastoral_visits.create.card_title")}</CardTitle></CardHeader>
        <CardContent>
          <PastoralVisitForm
            isPending={create.isPending}
            defaultMemberId={memberId}
            onCancel={() => router.push(`/${locale}/pastoral-visits`)}
            onSubmit={async (data) => { await create.mutateAsync(data); router.push(`/${locale}/pastoral-visits`); }}
          />
        </CardContent>
      </Card>
    </LayoutPage>
  );
}
