"use client"

import Link from "next/link"
import { Plus } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import NewsContent from "@/modules/news/components/news-content"
import { PERMISSIONS } from "@/lib/permissions"
import { useTranslation } from "@/context/i18n-context"
import { LayoutPage } from "../layoutPage"

export default function NewsPage() {
  const { t, locale } = useTranslation()

  return (
    <LayoutPage
      title={t("news.page.title")}
      description={t("news.page.description")}
      permission_view={PERMISSIONS.NEWS.VIEW}
      breadcrumbs={[{ label: t("news.page.breadcrumbs") }]}
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.NEWS.CREATE]}>
          <Button asChild className="h-10">
            <Link href={`/${locale}/news/crear`}>
              <Plus data-icon="inline-start" />
              {t("news.form.btn_new")}
            </Link>
          </Button>
        </PermissionGuard>
      }
    >
      <NewsContent />
    </LayoutPage>
  )
}
