"use client";

import { Code2, GitCompare, FileText, Copy, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { AuditDetailDiffTable } from "./audit-detail-diff-table";

interface Props {
  metadata?: Record<string, unknown> | null;
  beforeObj: Record<string, unknown> | null;
  afterObj: Record<string, unknown> | null;
  hasDiff: boolean;
  keysSet: Set<string>;
  copiedKey: string | null;
  onCopy: (text: string, keyName: string) => void;
}

export function AuditDetailMetadataCard({
  metadata,
  beforeObj,
  afterObj,
  hasDiff,
  keysSet,
  copiedKey,
  onCopy,
}: Props) {
  const { t } = useTranslation();

  return (
    <Card className="border-border/80 shadow-2xs">
      <CardHeader className="pb-3 border-b border-border/60">
        <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
          <Code2 className="size-4 text-primary" />
          <span>{t("audit_logs.detail.metadata_title") || "Inspección de Cambios y Metadatos"}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        <Tabs defaultValue={hasDiff ? "diff" : "json"} className="w-full">
          <TabsList className="mb-4">
            {hasDiff && (
              <TabsTrigger value="diff" className="gap-1.5 text-xs">
                <GitCompare className="size-3.5" />
                <span>{t("audit_logs.detail.tab_diff") || "Comparativa de Cambios"}</span>
              </TabsTrigger>
            )}
            <TabsTrigger value="json" className="gap-1.5 text-xs">
              <FileText className="size-3.5" />
              <span>{t("audit_logs.detail.tab_json") || "Payload JSON"}</span>
            </TabsTrigger>
          </TabsList>

          {hasDiff && (
            <TabsContent value="diff" className="space-y-4">
              <AuditDetailDiffTable beforeObj={beforeObj} afterObj={afterObj} keysSet={keysSet} />
            </TabsContent>
          )}

          <TabsContent value="json">
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onCopy(JSON.stringify(metadata, null, 2), "json")}
                className="absolute right-3 top-3 gap-1.5 text-[11px] h-7 bg-background/80 backdrop-blur-xs"
              >
                {copiedKey === "json" ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
                <span>{copiedKey === "json" ? (t("audit_logs.detail.copied") || "Copiado") : (t("audit_logs.detail.copy_json") || "Copiar JSON")}</span>
              </Button>
              <pre className="p-4 rounded-xl bg-muted/60 border border-border/80 font-mono text-xs overflow-x-auto text-foreground max-h-[500px] leading-relaxed">
                {metadata ? JSON.stringify(metadata, null, 2) : (t("audit_logs.detail.no_metadata") || "Sin metadatos")}
              </pre>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

