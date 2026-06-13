'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { NewsForm } from "@/modules/news/components/NewsForm"
import { useTranslation } from "@/context/i18n-context"

export default function CreateNewsPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.NEWS.CREATE}
      title={t("news.form.create_title")}
      description={t("news.form.create_page_desc")}
      backUrl="/news"
      breadcrumbs={[
        { label: t("news.page.breadcrumbs"), href: "/news" },
        { label: t("news.form.create_title") },
      ]}
    >
      <Card>
        <CardHeader>
          <CardTitle>{t("news.form.create_title")}</CardTitle>
          <CardDescription>{t("news.form.create_desc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <NewsForm mode="create" />
        </CardContent>
      </Card>
    </LayoutPage>
  )
}
