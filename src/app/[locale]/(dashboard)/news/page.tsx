"use client"

import { LayoutPage } from "../layoutPage"
import NewsContent from "@/modules/news/components/news-content"
import { PERMISSIONS } from "@/lib/permissions"
import { useTranslation } from "@/context/i18n-context"

export default function NewsPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      title={t("news.page.title") || "Noticias y Novedades"}
      description={t("news.page.description") || "Muro de anuncios, comunicados y publicaciones de la iglesia"}
      permission_view={PERMISSIONS.NEWS.VIEW}
      breadcrumbs={[
        { label: t("news.page.breadcrumbs") || "Noticias" },
      ]}
    >
      <NewsContent />
    </LayoutPage>
  )
}
