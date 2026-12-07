"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { TemplateForm } from "@/modules/worship/components/templates/template-form";
import { useChurchScope } from "@/modules/church-scope/context";
import { useWorshipTemplateMutations } from "@/modules/worship/hooks/useWorshipTemplateMutations";
import { LayoutPage } from "../../../layoutPage";

export default function WorshipTemplateCreatePage() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { churchId: activeChurchId = 0 } = useChurchScope();
  const { createTemplate } = useWorshipTemplateMutations(activeChurchId);

  return (
    <LayoutPage
      permission_view={PERMISSIONS.WORSHIP.MANAGE}
      title={t("worship.templates.create.title")}
      description={t("worship.templates.create.description")}
      backUrl={`/${locale}/worship/templates`}
      docsUrl="/docs/alabanza"
      breadcrumbs={[
        { label: t("worship.title"), href: `/${locale}/worship` },
        { label: t("worship.templates.page_title"), href: `/${locale}/worship/templates` },
        { label: t("worship.templates.create.title") },
      ]}
    >
      <div className="space-y-5">
        <TemplateForm
          key={activeChurchId}
          churchId={activeChurchId}
          isSaving={createTemplate.isPending}
          onCancel={() => router.back()}
          onSubmit={async (payload) => {
            await createTemplate.mutateAsync(payload);
            router.push(`/${locale}/worship/templates`);
          }}
        />
      </div>
    </LayoutPage>
  );
}
