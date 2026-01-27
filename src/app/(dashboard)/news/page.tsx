"use client"

import { LayoutPage } from "../layoutPage"
import NewsContent from "@/modules/news/components/news-content"

export default function NewsPage() {
  return (
    <LayoutPage
      title="Noticias"
      description="Gestión de noticias y anuncios de la iglesia"
      permission_view="view_news"
      breadcrumbs={[
        { label: "Noticias" },
      ]}
    >
      <NewsContent />
    </LayoutPage>
  )
}
