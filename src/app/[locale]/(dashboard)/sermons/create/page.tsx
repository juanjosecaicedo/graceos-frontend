"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../layoutPage";
import { SermonForm } from "@/modules/sermons/components/sermon-form";
import { useSermonsMutations } from "@/modules/sermons/hooks/useSermons";

export default function CreateSermonPage() {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { create } = useSermonsMutations();

  return (
    <LayoutPage
      title={t("sermons.create.title")}
      description={t("sermons.create.description")}
      permission_view={PERMISSIONS.SERMONS.CREATE}
      backUrl="/sermons"
      breadcrumbs={[
        { label: t("sermons.list.breadcrumb"), href: "/sermons" },
        { label: t("sermons.create.breadcrumb") },
      ]}
    >
      <Card>
        <CardHeader><CardTitle className="text-lg">{t("sermons.create.card_title")}</CardTitle></CardHeader>
        <CardContent>
          <SermonForm
            isPending={create.isPending}
            onCancel={() => router.push(`/${locale}/sermons`)}
            onSubmit={async (data) => {
              const res = await create.mutateAsync(data);
              router.push(`/${locale}/sermons/${res.data.id}`);
            }}
          />
        </CardContent>
      </Card>
    </LayoutPage>
  );
}
