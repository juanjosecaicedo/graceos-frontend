'use client'

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { NewsForm } from "@/modules/news/components/NewsForm"
import { newsApi } from "@/modules/news/api-client/news"
import { NewsResource } from "@/modules/news/types"
import { useTranslation } from "@/context/i18n-context"
import { toast } from "@/lib/toast"

function EditNewsContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { t } = useTranslation()

  const [newsData, setNewsData] = useState<NewsResource | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true)
        const result = await newsApi.get(id)
        setNewsData(result.data)
      } catch {
        toast.error(t("news.messages.load_error"), { position: "top-right" })
        router.push("/news")
      } finally {
        setLoading(false)
      }
    }
    fetchNews()
  }, [id, router, t])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72 mt-1" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
          <Skeleton className="h-48 w-full" />
        </CardContent>
      </Card>
    )
  }

  if (!newsData) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("news.form.edit_title")}</CardTitle>
        <CardDescription>{t("news.form.edit_desc")}</CardDescription>
      </CardHeader>
      <CardContent>
        <NewsForm mode="edit" id={newsData.id} initial_data={newsData.attributes} />
      </CardContent>
    </Card>
  )
}

export default function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.NEWS.EDIT}
      title={t("news.form.edit_title")}
      description={t("news.form.edit_page_desc")}
      backUrl="/news"
      breadcrumbs={[
        { label: t("news.page.breadcrumbs"), href: "/news" },
        { label: t("news.form.edit_title") },
      ]}
    >
      <EditNewsContent params={params} />
    </LayoutPage>
  )
}
