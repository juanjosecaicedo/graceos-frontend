"use client";

import { User, Globe, Monitor, Copy, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import type { AuditLogResource } from "../types";

interface Props {
  logResource: AuditLogResource;
  copiedKey: string | null;
  onCopy: (text: string, keyName: string) => void;
}

export function AuditDetailContextCards({ logResource, copiedKey, onCopy }: Props) {
  const { t } = useTranslation();
  const attrs = logResource.attributes;
  const userAttrs = attrs.user?.data?.attributes;
  const userLabel = t("audit_logs.user_label") || "Usuario";
  const systemLabel = t("audit_logs.system_label") || "Sistema";
  const userName = userAttrs?.name || (attrs.user_id ? `${userLabel} #${attrs.user_id}` : systemLabel);
  const userEmail = userAttrs?.email || "—";

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="border-border/80 shadow-2xs">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
            <User className="size-4 text-primary" />
            <span>{t("audit_logs.detail.actor_title") || "Usuario Ejecutante"}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-3 text-xs">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40 border border-border/60">
            <UserAvatar name={userName} avatar={userAttrs?.avatar ?? undefined} className="size-10" />
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-sm text-foreground truncate">{userName}</span>
              <span className="text-muted-foreground truncate">{userEmail}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="flex flex-col gap-1 p-2.5 rounded-md bg-muted/20 border border-border/40">
              <span className="text-muted-foreground text-[11px]">{t("audit_logs.detail.user_id") || "ID de Usuario"}</span>
              <span className="font-mono font-medium text-foreground">{attrs.user_id ? `#${attrs.user_id}` : (t("audit_logs.detail.na") || "N/A")}</span>
            </div>
            <div className="flex flex-col gap-1 p-2.5 rounded-md bg-muted/20 border border-border/40">
              <span className="text-muted-foreground text-[11px]">{t("audit_logs.detail.church_id") || "Iglesia ID"}</span>
              <span className="font-mono font-medium text-foreground">{attrs.church_id ? `#${attrs.church_id}` : (t("audit_logs.detail.global") || "Global")}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/80 shadow-2xs">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
            <Globe className="size-4 text-primary" />
            <span>{t("audit_logs.detail.network_title") || "Contexto de Red y Cliente"}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-3 text-xs">
          <div className="flex flex-col gap-1 p-2.5 rounded-md bg-muted/20 border border-border/40">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-[11px] flex items-center gap-1">
                <Globe className="size-3" />
                <span>{t("audit_logs.detail.ip_address") || "Dirección IP"}</span>
              </span>
              {attrs.ip && (
                <button type="button" onClick={() => onCopy(attrs.ip!, "ip")} className="text-[11px] text-primary hover:underline inline-flex items-center gap-1">
                  {copiedKey === "ip" ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
                  <span>{copiedKey === "ip" ? (t("audit_logs.detail.copied") || "Copiado") : (t("audit_logs.detail.copy") || "Copiar")}</span>
                </button>
              )}
            </div>
            <span className="font-mono font-semibold text-foreground text-sm">{attrs.ip || (t("audit_logs.detail.ip_unknown") || "Desconocida")}</span>
          </div>
          <div className="flex flex-col gap-1 p-2.5 rounded-md bg-muted/20 border border-border/40">
            <span className="text-muted-foreground text-[11px] flex items-center gap-1">
              <Monitor className="size-3" />
              <span>{t("audit_logs.detail.user_agent") || "Navegador / User Agent"}</span>
            </span>
            <span className="font-mono text-muted-foreground leading-relaxed break-all">{attrs.user_agent || (t("audit_logs.detail.ua_none") || "No provisto")}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

