import { auditLogs } from "@/drizzle/schema";
import { AuditLogRepository } from "@/repositories/auditLogRepository";
import { BaseService } from "@/services/baseService";
import { NextRequest } from "next/server";

export type NewAuditLogInput = typeof auditLogs.$inferInsert;

class AuditLogServiceClass extends BaseService<typeof AuditLogRepository, NewAuditLogInput, any> {
  constructor() {
    super(AuditLogRepository);
  }

  protected getFilterConfig() {
    return {
      search: { field: auditLogs.description, type: 'search' as const },
      action: { field: auditLogs.action, type: 'exact' as const },
      entity: { field: auditLogs.entity, type: 'exact' as const },
      userId: { field: auditLogs.userId, type: 'exact' as const },
      success: { field: auditLogs.success as any, type: 'exact' as const },
    };
  }

  protected getSortConfig() {
    return {
      createdAt: auditLogs.createdAt,
      action: auditLogs.action,
      entity: auditLogs.entity,
      userId: auditLogs.userId,
      success: auditLogs.success,
    } as any;
  }

  protected getDefaultSort() {
    return { field: auditLogs.createdAt, direction: 'desc' as const };
  }

  async record(request: NextRequest, payload: Omit<NewAuditLogInput, "ip" | "userAgent" | "createdAt" | "updatedAt">) {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
              request.headers.get("x-real-ip") || 
              request.headers.get("cf-connecting-ip") || 
              undefined;
    const userAgent = request.headers.get("user-agent") || undefined;
    const auth = await this.auth(request);

    const data: NewAuditLogInput = {
      ...payload,
      ip,
      userAgent,
      churchId: auth.churchId ?? null,
    } as any;

    return await this.store(data);
  }
}

export const AuditLogService = new AuditLogServiceClass();
