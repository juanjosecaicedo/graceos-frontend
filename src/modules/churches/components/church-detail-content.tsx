"use client";

import Link from "next/link";
import { Calendar, Pencil, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useChurch, useChurchMetas } from "@/modules/churches/hooks/useChurchesQueries";
import { useChurchesMutations } from "@/modules/churches/hooks/useChurchesMutations";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import type { PickedFile } from "@/components/file-picker";
import { AnnualPlanningCalendar } from "@/modules/events/components/AnnualPlanningCalendar";
import { ChurchIdentityCard } from "./detail/ChurchIdentityCard";
import { ChurchGeneralInfoCard } from "./detail/ChurchGeneralInfoCard";
import { ChurchServicesConfigCard } from "./detail/ChurchServicesConfigCard";
import { formatFoundationDate, getGoogleMapsUrl } from "./detail/ChurchDetailHelpers";

interface Props {
  churchId: string;
}

export default function ChurchDetailContent({ churchId }: Props) {
  const { t, locale } = useTranslation();
  const { data: churchData, isLoading } = useChurch(churchId);
  const { data: metasData, isLoading: metasLoading } = useChurchMetas(churchId);
  const { update } = useChurchesMutations();

  const church = churchData?.data;
  const attrs = church?.attributes;

  const handleAvatarChange = (file: PickedFile | null) => {
    if (!churchId || !attrs) return;
    update.mutate({ id: churchId, logo_id: file ? file.id : null });
  };

  const fullLocation = attrs ? [attrs.address, attrs.city, attrs.state].filter(Boolean).join(", ") : "";
  const foundationFormatted = formatFoundationDate(attrs?.foundation_date, locale);
  const googleMapsUrl = getGoogleMapsUrl(attrs?.latitude, attrs?.longitude, fullLocation);

  return (
    <div className="flex flex-col gap-6">
      <PermissionGuard permissions={[PERMISSIONS.CHURCHES.EDIT]}>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="outline" size="sm" asChild disabled={!church}>
            <Link href={`/churches/${churchId}/configuration`}>
              <SettingsIcon data-icon="inline-start" />
              {t("churches.config.breadcrumb") || t("churches.form.config_title") || t("common.settings")}
            </Link>
          </Button>
          <Button size="sm" asChild disabled={!church}>
            <Link href={`/churches/${churchId}/edit`}>
              <Pencil data-icon="inline-start" />
              {t("common.edit")}
            </Link>
          </Button>
        </div>
      </PermissionGuard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <ChurchIdentityCard
            churchId={churchId} attrs={attrs} isLoading={isLoading} isUpdating={update.isPending}
            onAvatarChange={handleAvatarChange} googleMapsUrl={googleMapsUrl}
            fullLocation={fullLocation} foundationFormatted={foundationFormatted}
          />
        </div>
        <div className="lg:col-span-8 flex flex-col gap-6">
          <ChurchGeneralInfoCard
            churchId={church?.id ? String(church.id) : churchId} attrs={attrs} isLoading={isLoading}
            googleMapsUrl={googleMapsUrl} foundationFormatted={foundationFormatted}
          />
          <ChurchServicesConfigCard metas={metasData?.metas} isLoading={metasLoading} />
        </div>
      </div>

      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="pb-3 border-b border-border/80">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center"><Calendar className="size-5" /></div>
            <div>
              <CardTitle className="text-lg">{t("churches.detail.planning_title")}</CardTitle>
              <CardDescription>{t("churches.detail.planning_desc")}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6"><AnnualPlanningCalendar lockedChurchId={Number(churchId)} showHeaderTitle={false} /></CardContent>
      </Card>
    </div>
  );
}
