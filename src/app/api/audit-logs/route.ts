import { NextRequest, NextResponse } from "next/server";
import { auditLogQuerySchema, auditLogSchema } from "@/lib/validations";
import { AuditLogService } from "@/services/auditLogService";
import { HTTP_STATUS } from "@/lib/http-status";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "AUDIT_LOGS");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const query = Object.fromEntries(searchParams.entries());

  const result = auditLogQuerySchema.safeParse(query);
  if (!result.success) {
    return NextResponse.json({ error: result.error.format() }, { status: HTTP_STATUS.BAD_REQUEST });
  }

  const { page, perPage, search, action, entity, userId, success, dateFrom, dateTo, orderBy, orderDirection } = result.data as any;

  const data = await AuditLogService.index(page, perPage, { search, action, entity, userId, success, dateFrom, dateTo, orderBy, orderDirection });
  return NextResponse.json(data, { status: HTTP_STATUS.OK });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "AUDIT_LOGS");
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const parsed = auditLogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.format() }, { status: HTTP_STATUS.BAD_REQUEST });
  }

  const payload = parsed.data;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || (request as any).ip || undefined;
  const userAgent = request.headers.get("user-agent") || undefined;

  const created = await AuditLogService.store({
    ...payload,
    userId: payload.userId ?? (auth as any).userId,
    ip,
    userAgent,
  } as any);

  return NextResponse.json({ data: created }, { status: HTTP_STATUS.CREATED });
}
