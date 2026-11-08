"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LayoutTemplate, Mails, MessageCircle, Layers } from "lucide-react";
import {
  useCommunicationTemplates,
  useEntityTypes,
} from "@/modules/communication-templates/hooks/useCommunicationTemplatesQueries";
import { useTranslation } from "@/context/i18n-context";
import { TemplateStatCard } from "./template-stat-card";

function StatsSkeleton() {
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
  );
}

export function TemplateStatsCards() {
  const { t } = useTranslation();
  const { data: templateData, isLoading } = useCommunicationTemplates({ perPage: 100 });
  const { data: entityTypesData } = useEntityTypes();

  if (isLoading) return <StatsSkeleton />;

  const templates = templateData?.data ?? [];
  const total = templateData?.meta?.total ?? templates.length;
  const emailCount = templates.filter((t) => t.attributes.type === "email").length;
  const whatsappCount = templates.filter((t) => t.attributes.type === "whatsapp").length;
  const entityTypesCount = entityTypesData?.data?.length ?? 0;
  const emailPercent = total > 0 ? Math.round((emailCount / total) * 100) : 0;
  const whatsappPercent = total > 0 ? Math.round((whatsappCount / total) * 100) : 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <TemplateStatCard
        title={t("communication_templates.stats.total_templates")}
        count={total}
        badgeText={t("communication_templates.stats.system_badge")}
        badgeClassName="bg-primary/5 text-primary border-primary/20"
        progressValue={100}
        description={t("communication_templates.stats.registered_desc")}
        icon={<LayoutTemplate className="size-4" />}
      />
      <TemplateStatCard
        title={t("communication_templates.stats.email_templates")}
        count={emailCount}
        badgeText={`${emailPercent}% Email`}
        badgeClassName="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25"
        progressValue={emailPercent}
        indicatorClassName="bg-blue-500"
        description={t("communication_templates.stats.email_desc")}
        icon={<Mails className="size-4" />}
        iconContainerClassName="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
        hoverBorderClassName="hover:border-blue-500/30"
      />
      <TemplateStatCard
        title={t("communication_templates.stats.whatsapp_templates")}
        count={whatsappCount}
        badgeText={`${whatsappPercent}% WhatsApp`}
        badgeClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
        progressValue={whatsappPercent}
        indicatorClassName="bg-emerald-500"
        description={t("communication_templates.stats.whatsapp_desc")}
        icon={<MessageCircle className="size-4" />}
        iconContainerClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
        hoverBorderClassName="hover:border-emerald-500/30"
      />
      <TemplateStatCard
        title={t("communication_templates.stats.entity_types")}
        count={entityTypesCount}
        badgeText={t("communication_templates.stats.modules_badge")}
        badgeClassName="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25"
        progressValue={100}
        indicatorClassName="bg-purple-500"
        description={t("communication_templates.stats.entities_desc")}
        icon={<Layers className="size-4" />}
        iconContainerClassName="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
        hoverBorderClassName="hover:border-purple-500/30"
      />
    </div>
  );
}
