"use client";

import { Building2, Clock, Compass, ExternalLink, Info, MapPin } from "lucide-react";
import type { ChurchAttributes } from "@/modules/churches/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  churchId: string;
  attrs?: ChurchAttributes;
  isLoading: boolean;
  googleMapsUrl: string | null;
  foundationFormatted: string | null;
}

export function ChurchGeneralInfoCard({ churchId, attrs, isLoading, googleMapsUrl, foundationFormatted }: Props) {
  const { t } = useTranslation();

  return (
    <Card className="border border-border/80 shadow-2xs">
      <CardHeader className="pb-3 border-b border-border/60">
        <div className="flex items-center gap-2">
          <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
            <Info className="size-4" />
          </div>
          <div>
            <CardTitle className="text-base font-bold">{t("churches.detail.general_info")}</CardTitle>
            <CardDescription className="text-xs">{t("churches.detail.general_desc")}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : attrs ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-3.5 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-2 justify-between">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
                  <MapPin className="size-4" /><span>{t("churches.detail.location_title")}</span>
                </div>
                <div className="flex flex-col gap-1 text-xs">
                  <span className="font-semibold text-foreground">{attrs.address || t("churches.detail.no_address")}</span>
                  <span className="text-muted-foreground font-mono">{[attrs.city, attrs.state].filter(Boolean).join(", ") || t("churches.detail.no_city")}</span>
                </div>
              </div>
              {googleMapsUrl && (
                <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-between text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-1.5 rounded-lg transition-colors mt-2">
                  <div className="flex items-center gap-1.5"><Compass className="size-3.5 text-emerald-500" /><span>{attrs.latitude && attrs.longitude ? `${t("churches.detail.gps_label")}: ${attrs.latitude}, ${attrs.longitude}` : t("churches.detail.google_maps")}</span></div>
                  <ExternalLink className="size-3 shrink-0" />
                </a>
              )}
            </div>

            <div className="p-3.5 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold text-xs">
                <Building2 className="size-4" /><span>{t("churches.detail.hierarchy_title")}</span>
              </div>
              <div className="flex flex-col gap-1 text-xs">
                <div className="flex items-center justify-between"><span className="text-muted-foreground">{t("churches.detail.official_id")}</span><span className="font-mono font-bold bg-muted px-1.5 py-0.5 rounded border border-border">#{churchId}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">{t("churches.detail.entity_type")}</span><Badge variant="outline" className="text-[10px] font-mono py-0 px-1.5">{t(`churches.types.${attrs.type}`) || attrs.type}</Badge></div>
                {attrs.parent?.data?.name && (
                  <div className="flex flex-col gap-0.5 pt-1"><span className="text-[10px] text-muted-foreground font-mono uppercase">{t("churches.detail.parent_church_label")}</span><span className="font-semibold text-foreground truncate">{attrs.parent.data.name}</span></div>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-2 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-semibold text-xs">
                <Clock className="size-4" /><span>{t("churches.detail.history_title")}</span>
              </div>
              <div className="flex flex-col gap-1.5 text-xs">
                <div><span className="text-[10px] text-muted-foreground font-mono block">{t("churches.detail.found_date_label")}</span><span className="font-semibold text-foreground">{foundationFormatted || t("churches.detail.not_registered")}</span></div>
                <div><span className="text-[10px] text-muted-foreground font-mono block">{t("churches.detail.registration_date_label")}</span><span className="font-mono text-muted-foreground">{attrs.created_at || "-"}</span></div>
              </div>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
