"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { AuditLogResource } from "../types";
import { AuditDetailHeaderCard } from "./audit-detail-header-card";
import { AuditDetailContextCards } from "./audit-detail-context-cards";
import { AuditDetailMetadataCard } from "./audit-detail-metadata-card";

interface AuditLogDetailContentProps {
  logResource?: AuditLogResource;
  isLoading?: boolean;
}

export function AuditLogDetailContent({ logResource, isLoading }: AuditLogDetailContentProps) {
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
  const keysSet = new Set<string>([...Object.keys(beforeObj || {}), ...Object.keys(afterObj || {})]);

  return (
    <div className="space-y-6">
      <AuditDetailHeaderCard logResource={logResource} copiedKey={copiedKey} onCopy={handleCopy} />
      <AuditDetailContextCards logResource={logResource} copiedKey={copiedKey} onCopy={handleCopy} />
      <AuditDetailMetadataCard
        metadata={metadata}
        beforeObj={beforeObj}
        afterObj={afterObj}
        hasDiff={hasDiff}
        keysSet={keysSet}
        copiedKey={copiedKey}
        onCopy={handleCopy}
      />
    </div>
  );
}
