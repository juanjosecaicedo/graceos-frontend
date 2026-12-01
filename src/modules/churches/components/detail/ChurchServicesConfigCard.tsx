"use client";

import { DollarSign, ExternalLink, Globe, Hash, Phone } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import type { ChurchMetas } from "@/modules/churches/types";
import { FeatureBadge } from "./ChurchDetailHelpers";

interface Props {
  metas?: ChurchMetas;
  isLoading: boolean;
}

export function ChurchServicesConfigCard({ metas, isLoading }: Props) {
  const { t } = useTranslation();

  return (
    <Card className="border border-border/80 shadow-2xs">
      <CardHeader className="pb-3 border-b border-border/60">
        <div className="flex items-center gap-2">
          <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Globe className="size-4" />
          </div>
          <div>
            <CardTitle className="text-base font-bold">{t("churches.detail.config_services")}</CardTitle>
            <CardDescription className="text-xs">{t("churches.detail.config_desc")}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4 flex flex-col gap-5">
        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full rounded-lg" />)}</div>
        ) : metas ? (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 text-xs font-medium"><Globe className="size-3.5" /><span>{t("churches.detail.website")}</span></div>
                {metas.website_url ? (
                  <a href={metas.website_url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-primary hover:underline truncate flex items-center gap-1">
                    <span className="truncate">{metas.website_url.replace(/^https?:\/\//, "")}</span>
                    <ExternalLink className="size-3 shrink-0" />
                  </a>
                ) : <span className="text-xs text-muted-foreground font-mono">-</span>}
              </div>

              <div className="p-3 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-medium"><Phone className="size-3.5" /><span>{t("churches.detail.phone")}</span></div>
                {metas.phone ? <a href={`tel:${metas.phone}`} className="text-xs font-mono font-semibold text-foreground hover:underline">{metas.phone}</a> : <span className="text-xs text-muted-foreground font-mono">-</span>}
              </div>

              <div className="p-3 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 text-xs font-medium"><DollarSign className="size-3.5" /><span>{t("churches.detail.currency")}</span></div>
                <span className="text-xs font-mono font-bold text-foreground">{metas.currency || "COP"}</span>
              </div>

              <div className="p-3 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 text-xs font-medium"><Hash className="size-3.5" /><span>{t("churches.detail.cost_center")}</span></div>
                <span className="text-xs font-mono font-semibold text-foreground truncate">{metas.cost_center || "-"}</span>
              </div>
            </div>

            <Separator />

            <div className="flex flex-col gap-2">
              <span className="text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">{t("churches.detail.active_features")}</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <FeatureBadge label={t("churches.detail.birthday_msg")} active={metas.enable_birthday_messages === "1"} />
                <FeatureBadge label={t("churches.detail.service_reminders")} active={metas.enable_service_reminders === "1"} />
                <FeatureBadge label={t("churches.detail.public_reg")} active={metas.enable_public_registration_members === "1"} />
                <FeatureBadge label={t("churches.detail.event_notif")} active={metas.enable_event_notifications === "1"} />
                <FeatureBadge label={t("churches.detail.news_notif")} active={metas.enable_news_notifications === "1"} />
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground font-mono">{t("churches.detail.no_config")}</p>
        )}
      </CardContent>
    </Card>
  );
}
