"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../layoutPage";
import { SmallGroupForm } from "@/modules/small-groups/components/small-group-form";
import { useSmallGroupsMutations } from "@/modules/small-groups/hooks/useSmallGroupsMutations";

export default function CreateSmallGroupPage() {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { create } = useSmallGroupsMutations();

  return (
    <LayoutPage
      title={t("small_groups.create.title")}
      description={t("small_groups.create.description")}
      permission_view={PERMISSIONS.SMALL_GROUPS.CREATE}
      backUrl="/small-groups"
      breadcrumbs={[
        { label: t("small_groups.list.breadcrumb"), href: "/small-groups" },
        { label: t("small_groups.create.breadcrumb") },
      ]}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("small_groups.create.card_title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <SmallGroupForm
            isPending={create.isPending}
            onCancel={() => router.push(`/${locale}/small-groups`)}
            onSubmit={async (data) => {
              const res = await create.mutateAsync(data);
              router.push(`/${locale}/small-groups/${res.data.id}`);
            }}
          />
        </CardContent>
      </Card>
    </LayoutPage>
  );
}
