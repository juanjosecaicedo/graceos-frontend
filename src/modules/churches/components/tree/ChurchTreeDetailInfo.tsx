"use client";

import { Calendar, Mail, MapPin, ShieldCheck, User } from "lucide-react";
import type { ChurchTreeNodeData } from "../../types";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  church: ChurchTreeNodeData;
}

export function ChurchTreeDetailInfo({ church }: Props) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4 text-sm">
      <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-muted/40 border">
        <div className="space-y-0.5">
          <p className="text-xs text-muted-foreground font-medium">{t("churches.tree.drawer.members")}</p>
          <p className="text-lg font-bold text-foreground">{church.total_members ?? 0}</p>
        </div>
        <div className="space-y-0.5">
          <p className="text-xs text-muted-foreground font-medium">{t("churches.tree.drawer.district")}</p>
          <p className="text-sm font-semibold text-foreground truncate">{church.district?.name || t("churches.tree.no_district")}</p>
        </div>
      </div>

      <div className="space-y-3 divide-y">
        {church.address && (
          <div className="pt-2 flex items-start gap-2.5">
            <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <div><p className="text-xs text-muted-foreground">{t("churches.tree.drawer.address")}</p><p className="font-medium text-xs">{church.address}</p></div>
          </div>
        )}
        {church.email && (
          <div className="pt-2 flex items-start gap-2.5">
            <Mail className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <div><p className="text-xs text-muted-foreground">{t("churches.tree.drawer.email")}</p><p className="font-medium text-xs break-all">{church.email}</p></div>
          </div>
        )}
        {church.responsible?.name && (
          <div className="pt-2 flex items-start gap-2.5">
            <User className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <div><p className="text-xs text-muted-foreground">{t("churches.tree.drawer.responsible")}</p><p className="font-medium text-xs">{church.responsible.name}</p></div>
          </div>
        )}
        {church.assistant?.name && (
          <div className="pt-2 flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <div><p className="text-xs text-muted-foreground">{t("churches.tree.drawer.assistant")}</p><p className="font-medium text-xs">{church.assistant.name}</p></div>
          </div>
        )}
        {church.foundation_date && (
          <div className="pt-2 flex items-start gap-2.5">
            <Calendar className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <div><p className="text-xs text-muted-foreground">{t("churches.tree.drawer.foundation")}</p><p className="font-medium text-xs">{church.foundation_date}</p></div>
          </div>
        )}
      </div>
    </div>
  );
}
