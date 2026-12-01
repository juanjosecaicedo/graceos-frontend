"use client";

import { Building2, Calendar, ExternalLink, Layers, Mail, MapPin, Navigation } from "lucide-react";
import type { ChurchAttributes } from "@/modules/churches/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import AvatarUpload from "@/components/avatar-upload";
import type { PickedFile } from "@/components/file-picker";
import { useTranslation } from "@/context/i18n-context";
import { InfoRow, STATUS_VARIANTS } from "./ChurchDetailHelpers";

interface Props {
  churchId: string;
  attrs?: ChurchAttributes;
  isLoading: boolean;
  isUpdating: boolean;
  onAvatarChange: (file: PickedFile | null) => void;
  googleMapsUrl: string | null;
  fullLocation: string;
  foundationFormatted: string | null;
}

export function ChurchIdentityCard({
  churchId, attrs, isLoading, isUpdating, onAvatarChange,
  googleMapsUrl, fullLocation, foundationFormatted,
}: Props) {
  const { t } = useTranslation();
  const logo = attrs?.logo?.data?.attributes;

  return (
    <Card className="border border-border/80 shadow-2xs">
      <CardContent className="pt-6 flex flex-col gap-4">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="size-16 rounded-full mx-auto" />
            <Skeleton className="h-5 w-3/4 mx-auto" />
            <Skeleton className="h-4 w-1/2 mx-auto" />
          </div>
        ) : attrs ? (
          <div className="flex flex-col gap-3">
            <AvatarUpload defaultAvatar={logo?.url} churchId={churchId} onFileChange={onAvatarChange} disabled={isUpdating} />
            <div className="space-y-1">
              <p className="font-bold text-lg leading-tight text-foreground">{attrs.name}</p>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="outline" className="font-mono text-xs">{t(`churches.types.${attrs.type}`) || attrs.type}</Badge>
                <Badge variant={STATUS_VARIANTS[attrs.status] ?? "outline"} className="font-mono text-xs">
                  {t(`churches.statuses.${attrs.status}`) || attrs.status}
                </Badge>
              </div>
            </div>
            <Separator />
            <div className="w-full flex flex-col gap-3 pt-1">
              <InfoRow
                icon={<MapPin className="size-4" />}
                label={t("churches.detail.address")}
                value={fullLocation || null}
                action={googleMapsUrl ? (
                  <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[11px] font-mono font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded-md transition-colors w-max mt-1.5">
                    <Navigation className="size-3" /><span>{t("churches.detail.view_google_maps")}</span><ExternalLink className="size-2.5 shrink-0" />
                  </a>
                ) : undefined}
              />
              <InfoRow icon={<Mail className="size-4" />} label={t("churches.detail.email")} value={attrs.email} href={attrs.email ? `mailto:${attrs.email}` : undefined} />
              <InfoRow icon={<Calendar className="size-4" />} label={t("churches.detail.foundation")} value={foundationFormatted} />
              <InfoRow icon={<Building2 className="size-4" />} label={t("churches.detail.district")} value={attrs.district?.data?.name} />
              {attrs.parent?.data?.name && (
                <InfoRow icon={<Layers className="size-4" />} label={t("churches.detail.parent_church")} value={attrs.parent.data.name} />
              )}
            </div>
          </div>
        ) : (
          <p className="text-center text-muted-foreground text-sm py-4">{t("churches.detail.not_found")}</p>
        )}
      </CardContent>
    </Card>
  );
}
