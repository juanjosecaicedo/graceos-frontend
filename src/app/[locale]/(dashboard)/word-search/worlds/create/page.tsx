"use client";

import { useRouter } from "next/navigation";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { WorldForm } from "@/modules/word-search/components/world-form/world-form";
import { useWordSearchWorldMutations } from "@/modules/word-search/hooks/useWordSearchWorldMutations";

export default function CreateWordSearchWorldPage() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { create } = useWordSearchWorldMutations();

  return (
    <LayoutPage
      title={t("word_search.worlds.create_title")}
      description={t("word_search.worlds.create_description")}
      permission_view={PERMISSIONS.WORD_SEARCH.MANAGE}
      backUrl="/word-search"
      breadcrumbs={[
        { label: t("word_search.breadcrumb"), href: "/word-search" },
        { label: t("word_search.worlds.create_title") },
      ]}
    >
      <WorldForm
        isPending={create.isPending}
        onCancel={() => router.push(`/${locale}/word-search`)}
        onSubmit={async (data) => {
          const res = await create.mutateAsync(data);
          router.push(`/${locale}/word-search/worlds/${res.data.id}/edit`);
        }}
      />
    </LayoutPage>
  );
}
