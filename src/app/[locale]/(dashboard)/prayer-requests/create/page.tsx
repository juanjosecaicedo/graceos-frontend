"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../layoutPage";
import { PrayerRequestForm } from "@/modules/prayer-requests/components/prayer-request-form";
import { usePrayerRequestsMutations } from "@/modules/prayer-requests/hooks/usePrayerRequestsMutations";

export default function CreatePrayerRequestPage() {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { create } = usePrayerRequestsMutations();

  return (
    <LayoutPage
      title={t("prayer_requests.create.title")}
      description={t("prayer_requests.create.description")}
      permission_view={PERMISSIONS.PRAYER_REQUESTS.CREATE}
      backUrl="/prayer-requests"
      breadcrumbs={[
        { label: t("prayer_requests.list.breadcrumb"), href: "/prayer-requests" },
        { label: t("prayer_requests.create.breadcrumb") },
      ]}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("prayer_requests.create.card_title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <PrayerRequestForm
            isPending={create.isPending}
            onCancel={() => router.push(`/${locale}/prayer-requests`)}
            onSubmit={async (data) => {
              const res = await create.mutateAsync(data);
              router.push(`/${locale}/prayer-requests/${res.data.id}`);
            }}
          />
        </CardContent>
      </Card>
    </LayoutPage>
  );
}
