import { NextRequest } from "next/server";
import { AuditLogService } from "@/services/auditLogService";
import { configManager } from "@/services/configManager";

export type AuditAction = "CREATE" | "UPDATE" | "DELETE";

export async function logAuditSuccess(
  request: NextRequest,
  params: {
    action: AuditAction;
    entity: string;
    entityId?: string | number | null;
    description?: string;
    metadata?: unknown;
    userId: number;
  }
) {
  try {
    const auditEnabled = await configManager.getBoolean('security_audit_log')
    if (auditEnabled === false) return

    await AuditLogService.record(request, {
      action: params.action,
      entity: params.entity,
      entityId: params.entityId?.toString(),
      description: params.description,
      metadata: params.metadata as any,
      success: true,
      userId: params.userId,
    } as any);
  } catch (e) {
    // We should not block the main request flow if auditing fails
    console.error("Audit log failed:", e);
  }
}
