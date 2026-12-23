"use client"

import { Layers, LayoutTemplate, Mails, MessageCircle } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import {
  useCommunicationTemplates,
  useEntityTypes,
} from "@/modules/communication-templates/hooks/useCommunicationTemplatesQueries"

export function TemplateStatsCards() {
  const { t } = useTranslation()
  const { data: templateData, isLoading } = useCommunicationTemplates({ perPage: 100 })
  const { data: entityTypesData } = useEntityTypes()

  const templates = templateData?.data ?? []
  const total = templateData?.meta?.total ?? templates.length
  const emailCount = templates.filter((item) => item.attributes.type === "email").length
  const whatsappCount = templates.filter((item) => item.attributes.type === "whatsapp").length
  const entityTypesCount = entityTypesData?.data?.length ?? 0
  const emailPercent = total > 0 ? Math.round((emailCount / total) * 100) : 0
  const whatsappPercent = total > 0 ? Math.round((whatsappCount / total) * 100) : 0

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={4}>
      <StatCard
        icon={LayoutTemplate}
        label={t("communication_templates.stats.total_templates")}
        value={total}
        note={t("communication_templates.stats.registered_desc")}
      />
      <StatCard
        icon={Mails}
        label={t("communication_templates.stats.email_templates")}
        value={emailCount}
        highlight={`${emailPercent}%`}
        note={t("communication_templates.stats.email_desc")}
      />
      <StatCard
        icon={MessageCircle}
        label={t("communication_templates.stats.whatsapp_templates")}
        value={whatsappCount}
        highlight={`${whatsappPercent}%`}
        tone="positive"
        note={t("communication_templates.stats.whatsapp_desc")}
      />
      <StatCard
        icon={Layers}
        label={t("communication_templates.stats.entity_types")}
        value={entityTypesCount}
        note={t("communication_templates.stats.entities_desc")}
      />
    </StatCardsGrid>
  )
}
