import {NextRequest, NextResponse} from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import {AuditLogRepository} from "@/repositories/auditLogRepository";
import {HTTP_STATUS} from "@/lib/http-status";
import {requireApiAccess} from "@/lib/permissionManager";

export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "AUDIT_LOGS");
  if (!auth.ok) return auth.response;

  try {
    const {id: ID} = await params;

    const id = Number(ID);
    if (Number.isNaN(id)) {
      return NextResponse.json({error: "ID inválido"}, {status: HTTP_STATUS.BAD_REQUEST});
    }

    const data = await AuditLogRepository.getById(id);
    if (!data || data.length === 0) {
      return NextResponse.json({error: "Registro no encontrado"}, {status: HTTP_STATUS.NOT_FOUND});
    }

    return NextResponse.json({data: data[0]}, {status: HTTP_STATUS.OK});
  } catch (e) {
    return handleApiError(e, "audit-logs/[id]")
  }
}
