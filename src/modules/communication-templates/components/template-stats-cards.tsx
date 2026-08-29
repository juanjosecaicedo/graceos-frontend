"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { LayoutTemplate, Mails, MessageCircle, Layers } from "lucide-react"
import { useCommunicationTemplates, useEntityTypes } from "@/modules/communication-templates/hooks/useCommunicationTemplatesQueries"
import { useTranslation } from "@/context/i18n-context"

export function TemplateStatsCards() {
  const { t } = useTranslation()
  const { data: templateData, isLoading } = useCommunicationTemplates({ perPage: 100 })
  const { data: entityTypesData } = useEntityTypes()

  const templates = templateData?.data ?? []
  const total = templateData?.meta?.total ?? templates.length

  const emailCount = templates.filter((t) => t.attributes.type === "email").length
  const whatsappCount = templates.filter((t) => t.attributes.type === "whatsapp").length
  const entityTypesCount = entityTypesData?.data?.length ?? 0

  const emailPercent = total > 0 ? Math.round((emailCount / total) * 100) : 0
  const whatsappPercent = total > 0 ? Math.round((whatsappCount / total) * 100) : 0

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="border-border/80 shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="size-9 rounded-xl" />
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Skeleton className="h-8 w-20 rounded-md" />
              <Skeleton className="h-1.5 w-full rounded-full" />
              <Skeleton className="h-3 w-32 rounded-md" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: Total Plantillas */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-primary/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("communication_templates.stats.total_templates") || "Total Plantillas"}
          </CardTitle>
          <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
            <LayoutTemplate className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">{total}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-primary/5 text-primary border-primary/20">
              Sistema
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" />
          <p className="text-xs text-muted-foreground">Plantillas registradas</p>
        </CardContent>
      </Card>

      {/* Card 2: Plantillas Email */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-blue-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("communication_templates.stats.email_templates") || "Plantillas Email"}
          </CardTitle>
          <div className="size-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0">
            <Mails className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">{emailCount}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25">
              {emailPercent}% Email
            </Badge>
          </div>
          <Progress value={emailPercent} className="h-1.5" indicatorClassName="bg-blue-500" />
          <p className="text-xs text-muted-foreground">Formatos HTML para correo</p>
        </CardContent>
      </Card>

      {/* Card 3: Plantillas WhatsApp */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-emerald-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("communication_templates.stats.whatsapp_templates") || "Plantillas WhatsApp"}
          </CardTitle>
          <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <MessageCircle className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">{whatsappCount}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25">
              {whatsappPercent}% WhatsApp
            </Badge>
          </div>
          <Progress value={whatsappPercent} className="h-1.5" indicatorClassName="bg-emerald-500" />
          <p className="text-xs text-muted-foreground">Mensajes de texto directo</p>
        </CardContent>
      </Card>

      {/* Card 4: Entidades Conectadas */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-purple-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("communication_templates.stats.entity_types") || "Entidades Conectadas"}
          </CardTitle>
          <div className="size-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0">
            <Layers className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">{entityTypesCount}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25">
              Modulos
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" indicatorClassName="bg-purple-500" />
          <p className="text-xs text-muted-foreground">Orígenes de datos dinámicos</p>
        </CardContent>
      </Card>
    </div>
  )
}
