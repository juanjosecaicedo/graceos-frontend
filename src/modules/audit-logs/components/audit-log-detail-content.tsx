"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ShieldCheck,
  ShieldAlert,
  Clock,
  User,
  Globe,
  Monitor,
  Copy,
  Check,
  Code2,
  GitCompare,
  FileText,
  Tag,
} from "lucide-react";
import { dateToString } from "@/lib/time-utils";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import type { AuditLogResource } from "../types";
import { getActionBadge } from "./audit-log-columns";

interface AuditLogDetailContentProps {
  logResource?: AuditLogResource;
  isLoading?: boolean;
}

export function AuditLogDetailContent({
  logResource,
  isLoading,
}: AuditLogDetailContentProps) {
  const { t } = useTranslation();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, keyName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyName);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  if (isLoading || !logResource) {
    return (
      <div className="space-y-6">
        <Card className="p-6">
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-4 w-96 mb-6" />
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </Card>
        <Card className="p-6">
          <Skeleton className="h-6 w-48 mb-4" />
          <Skeleton className="h-40 w-full" />
        </Card>
      </div>
    );
  }

  const attrs = logResource.attributes;
  const metadata = attrs.metadata;
  const beforeObj = (metadata?.before as Record<string, unknown>) ?? null;
  const afterObj = (metadata?.after as Record<string, unknown>) ?? null;
  const hasDiff = Boolean(beforeObj || afterObj);

  const userAttrs = attrs.user?.data?.attributes;
  const userLabel = t("audit_logs.user_label") || "Usuario";
  const systemLabel = t("audit_logs.system_label") || "Sistema";
  const userName =
    userAttrs?.name ||
    (attrs.user_id ? `${userLabel} #${attrs.user_id}` : systemLabel);
  const userEmail = userAttrs?.email || "—";

  const keysSet = new Set<string>([
    ...Object.keys(beforeObj || {}),
    ...Object.keys(afterObj || {}),
  ]);

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <Card className="border-border/80 bg-gradient-to-r from-card via-card to-muted/20 shadow-xs">
        <CardContent className="p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center flex-wrap gap-2.5">
              {getActionBadge(attrs.action, t)}
              <Badge
                variant="outline"
                className="gap-1.5 text-xs font-medium px-2.5 py-0.5 bg-background"
              >
                <Tag className="size-3.5 text-primary" />
                <span>{attrs.label}</span>
                {attrs.entity_id && (
                  <span className="font-mono text-muted-foreground">
                    #{attrs.entity_id}
                  </span>
                )}
              </Badge>

              {attrs.success ? (
                <Badge
                  variant="outline"
                  className="gap-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-xs px-2.5 py-0.5"
                >
                  <ShieldCheck className="size-3.5 text-emerald-500" />
                  <span>
                    {t("audit_logs.status.success") || "Éxito (200 OK)"}
                  </span>
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="gap-1.5 bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30 text-xs px-2.5 py-0.5"
                >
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
              onClick={() =>
                handleCopy(JSON.stringify(logResource, null, 2), "all")
              }
              className="gap-1.5 text-xs h-8"
            >
              {copiedKey === "all" ? (
                <Check className="size-3.5 text-emerald-500" />
              ) : (
                <Copy className="size-3.5" />
              )}
              <span>
                {copiedKey === "all"
                  ? t("audit_logs.detail.copied") || "Copiado"
                  : t("audit_logs.detail.copy_record") || "Copiar Registro"}
              </span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Grid: Context & Actor Info */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Card 1: Actor User Info */}
        <Card className="border-border/80 shadow-2xs">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <User className="size-4 text-primary" />
              <span>
                {t("audit_logs.detail.actor_title") || "Usuario Ejecutante"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3 text-xs">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40 border border-border/60">
              <UserAvatar
                name={userName}
                avatar={userAttrs?.avatar ?? undefined}
                className="size-10"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-sm text-foreground truncate">
                  {userName}
                </span>
                <span className="text-muted-foreground truncate">
                  {userEmail}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="flex flex-col gap-1 p-2.5 rounded-md bg-muted/20 border border-border/40">
                <span className="text-muted-foreground text-[11px]">
                  {t("audit_logs.detail.user_id") || "ID de Usuario"}
                </span>
                <span className="font-mono font-medium text-foreground">
                  {attrs.user_id
                    ? `#${attrs.user_id}`
                    : t("audit_logs.detail.na") || "N/A"}
                </span>
              </div>

              <div className="flex flex-col gap-1 p-2.5 rounded-md bg-muted/20 border border-border/40">
                <span className="text-muted-foreground text-[11px]">
                  {t("audit_logs.detail.church_id") || "Iglesia ID"}
                </span>
                <span className="font-mono font-medium text-foreground">
                  {attrs.church_id
                    ? `#${attrs.church_id}`
                    : t("audit_logs.detail.global") || "Global"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Network & Client Context */}
        <Card className="border-border/80 shadow-2xs">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <Globe className="size-4 text-primary" />
              <span>
                {t("audit_logs.detail.network_title") ||
                  "Contexto de Red y Cliente"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3 text-xs">
            <div className="flex flex-col gap-1 p-2.5 rounded-md bg-muted/20 border border-border/40">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground text-[11px] flex items-center gap-1">
                  <Globe className="size-3" />
                  <span>
                    {t("audit_logs.detail.ip_address") || "Dirección IP"}
                  </span>
                </span>
                {attrs.ip && (
                  <button
                    type="button"
                    onClick={() => handleCopy(attrs.ip!, "ip")}
                    className="text-[11px] text-primary hover:underline inline-flex items-center gap-1"
                  >
                    {copiedKey === "ip" ? (
                      <Check className="size-3 text-emerald-500" />
                    ) : (
                      <Copy className="size-3" />
                    )}
                    <span>
                      {copiedKey === "ip"
                        ? t("audit_logs.detail.copied") || "Copiado"
                        : t("audit_logs.detail.copy") || "Copiar"}
                    </span>
                  </button>
                )}
              </div>
              <span className="font-mono font-semibold text-foreground text-sm">
                {attrs.ip || t("audit_logs.detail.ip_unknown") || "Desconocida"}
              </span>
            </div>

            <div className="flex flex-col gap-1 p-2.5 rounded-md bg-muted/20 border border-border/40">
              <span className="text-muted-foreground text-[11px] flex items-center gap-1">
                <Monitor className="size-3" />
                <span>
                  {t("audit_logs.detail.user_agent") ||
                    "Navegador / User Agent"}
                </span>
              </span>
              <span className="font-mono text-muted-foreground leading-relaxed break-all">
                {attrs.user_agent ||
                  t("audit_logs.detail.ua_none") ||
                  "No provisto"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Metadata & Diff Inspector Tabs */}
      <Card className="border-border/80 shadow-2xs">
        <CardHeader className="pb-3 border-b border-border/60">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <Code2 className="size-4 text-primary" />
              <span>
                {t("audit_logs.detail.metadata_title") ||
                  "Inspección de Cambios y Metadatos"}
              </span>
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <Tabs defaultValue={hasDiff ? "diff" : "json"} className="w-full">
            <TabsList className="mb-4">
              {hasDiff && (
                <TabsTrigger value="diff" className="gap-1.5 text-xs">
                  <GitCompare className="size-3.5" />
                  <span>
                    {t("audit_logs.detail.tab_diff") ||
                      "Comparativa de Cambios"}
                  </span>
                </TabsTrigger>
              )}
              <TabsTrigger value="json" className="gap-1.5 text-xs">
                <FileText className="size-3.5" />
                <span>{t("audit_logs.detail.tab_json") || "Payload JSON"}</span>
              </TabsTrigger>
            </TabsList>

            {hasDiff && (
              <TabsContent value="diff" className="space-y-4">
                <div className="rounded-xl border border-border/80 overflow-hidden bg-card">
                  <div className="grid grid-cols-12 bg-muted/50 p-2.5 text-xs font-semibold border-b border-border text-muted-foreground">
                    <div className="col-span-4 sm:col-span-3">
                      {t("audit_logs.detail.diff_field") || "Campo"}
                    </div>
                    <div className="col-span-4 sm:col-span-4 text-rose-600 dark:text-rose-400">
                      {t("audit_logs.detail.diff_before") || "Antes (Before)"}
                    </div>
                    <div className="col-span-4 sm:col-span-5 text-emerald-600 dark:text-emerald-400">
                      {t("audit_logs.detail.diff_after") || "Después (After)"}
                    </div>
                  </div>

                  <div className="divide-y divide-border/60 max-h-[500px] overflow-y-auto">
                    {Array.from(keysSet).map((key) => {
                      const valBefore = beforeObj ? beforeObj[key] : undefined;
                      const valAfter = afterObj ? afterObj[key] : undefined;
                      const isChanged =
                        JSON.stringify(valBefore) !== JSON.stringify(valAfter);

                      return (
                        <div
                          key={key}
                          className={`grid grid-cols-12 p-2.5 text-xs transition-colors ${
                            isChanged
                              ? "bg-amber-500/5 hover:bg-amber-500/10"
                              : "hover:bg-muted/30"
                          }`}
                        >
                          <div className="col-span-4 sm:col-span-3 font-mono font-medium text-foreground truncate pr-2">
                            {key}
                          </div>
                          <div className="col-span-4 sm:col-span-4 font-mono text-rose-600 dark:text-rose-400 bg-rose-500/10 p-1.5 rounded border border-rose-500/20 break-all">
                            {valBefore !== undefined
                              ? JSON.stringify(valBefore)
                              : "—"}
                          </div>
                          <div className="col-span-4 sm:col-span-5 font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 p-1.5 rounded border border-emerald-500/20 break-all">
                            {valAfter !== undefined
                              ? JSON.stringify(valAfter)
                              : "—"}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </TabsContent>
            )}

            <TabsContent value="json">
              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleCopy(JSON.stringify(metadata, null, 2), "json")
                  }
                  className="absolute right-3 top-3 gap-1.5 text-[11px] h-7 bg-background/80 backdrop-blur-xs"
                >
                  {copiedKey === "json" ? (
                    <Check className="size-3 text-emerald-500" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                  <span>
                    {copiedKey === "json"
                      ? t("audit_logs.detail.copied") || "Copiado"
                      : t("audit_logs.detail.copy_json") || "Copiar JSON"}
                  </span>
                </Button>
                <pre className="p-4 rounded-xl bg-muted/60 border border-border/80 font-mono text-xs overflow-x-auto text-foreground max-h-[500px] leading-relaxed">
                  {metadata
                    ? JSON.stringify(metadata, null, 2)
                    : t("audit_logs.detail.no_metadata") || "Sin metadatos"}
                </pre>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
