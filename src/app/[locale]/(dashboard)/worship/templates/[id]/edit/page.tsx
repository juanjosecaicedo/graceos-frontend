"use client";

import { useParams, useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { TemplateForm } from "@/modules/worship/components/templates/template-form";
import { useWorshipTemplate } from "@/modules/worship/hooks/useWorshipTemplates";
import { useWorshipTemplateMutations } from "@/modules/worship/hooks/useWorshipTemplateMutations";
import { LayoutPage } from "../../../../layoutPage";

export default function WorshipTemplateEditPage() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { data, isLoading } = useWorshipTemplate(params.id);
  const churchId = data?.data.attributes.church_id ?? 0;
  const { updateTemplate } = useWorshipTemplateMutations(churchId);

  return (
    <LayoutPage
      permission_view={PERMISSIONS.WORSHIP.MANAGE}
      title={t("worship.templates.edit.title")}
      description={t("worship.templates.edit.description")}
      backUrl={`/${locale}/worship/templates`}
      docsUrl="/docs/alabanza"
      breadcrumbs={[
        { label: t("worship.title"), href: `/${locale}/worship` },
        { label: t("worship.templates.page_title"), href: `/${locale}/worship/templates` },
        { label: t("worship.templates.edit.title") },
      ]}
    >
      {isLoading || !data?.data ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : (
        <TemplateForm
          churchId={churchId}
          initial={data.data}
          isSaving={updateTemplate.isPending}
          onCancel={() => router.back()}
          onSubmit={async (payload) => {
            await updateTemplate.mutateAsync({ id: params.id, payload });
            router.push(`/${locale}/worship/templates`);
          }}
        />
      )}
    </LayoutPage>
  );
}
