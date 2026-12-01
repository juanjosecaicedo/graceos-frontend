"use client";

import { Tag, ShieldCheck, ShieldAlert, Clock, Copy, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { dateToString } from "@/lib/time-utils";
import { useTranslation } from "@/context/i18n-context";
import type { AuditLogResource } from "../types";
import { getActionBadge } from "./audit-action-badge";

interface Props {
  logResource: AuditLogResource;
  copiedKey: string | null;
  onCopy: (text: string, keyName: string) => void;
}

export function AuditDetailHeaderCard({ logResource, copiedKey, onCopy }: Props) {
  const { t } = useTranslation();
  const attrs = logResource.attributes;

  return (
    <Card className="border-border/80 bg-gradient-to-r from-card via-card to-muted/20 shadow-xs">
      <CardContent className="p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center flex-wrap gap-2.5">
            {getActionBadge(attrs.action, t)}
            <Badge variant="outline" className="gap-1.5 text-xs font-medium px-2.5 py-0.5 bg-background">
              <Tag className="size-3.5 text-primary" />
              <span>{attrs.label}</span>
              {attrs.entity_id && <span className="font-mono text-muted-foreground">#{attrs.entity_id}</span>}
            </Badge>

            {attrs.success ? (
              <Badge variant="outline" className="gap-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-xs px-2.5 py-0.5">
                <ShieldCheck className="size-3.5 text-emerald-500" />
                <span>{t("audit_logs.status.success") || "Éxito (200 OK)"}</span>
              </Badge>
            ) : (
              <Badge variant="outline" className="gap-1.5 bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30 text-xs px-2.5 py-0.5">
                <ShieldAlert className="size-3.5 text-rose-500" />
                <span>{t("audit_logs.status.failure") || "Fallo"}</span>
              </Badge>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-1">
            {attrs.description || `${attrs.action} en ${attrs.entity}`}
          </h2>

          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
            <Clock className="size-3.5" />
            <span>{dateToString(attrs.updated_at || attrs.created_at)}</span>
            <span>•</span>
            <span className="font-mono">{attrs.created_at}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCopy(JSON.stringify(logResource, null, 2), "all")}
            className="gap-1.5 text-xs h-8"
          >
            {copiedKey === "all" ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
            <span>{copiedKey === "all" ? (t("audit_logs.detail.copied") || "Copiado") : (t("audit_logs.detail.copy_record") || "Copiar Registro")}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

