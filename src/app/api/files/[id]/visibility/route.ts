import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";
import {HTTP_STATUS} from "@/lib/http-status";
import {FileVisibilityService} from "@/modules/storage-manager/services/fileVisibilityService";

/**
 * GET /api/files/[id]/visibility
 * Returns the list of church IDs that can view the file. Empty array => público (todas las iglesias)
 */
export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "FILES");
  if (!auth.ok) return auth.response;

  try {
    const {id} = await params;
    const fileId = Number(id);
    if (!Number.isFinite(fileId)) {
      return NextResponse.json({error: "ID inválido"}, {status: HTTP_STATUS.BAD_REQUEST});
    }

    const ids = await FileVisibilityService.listChurchIdsByFile(fileId);
    return NextResponse.json({data: ids}, {status: HTTP_STATUS.OK});
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({
      error: "Internal server error",
      details: message
    }, {status: HTTP_STATUS.INTERNAL_SERVER_ERROR});
  }
}

/**
 * PUT /api/files/[id]/visibility
 * Replaces the list of church IDs that can view the file. Send { churchIds: number[] }
 * Passing an empty array makes the file public for todas las iglesias.
 */
export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "FILES");
  if (!auth.ok) return auth.response;

  try {
    const {id} = await params;

    const fileId = Number(id);
    if (!Number.isFinite(fileId)) {
      return NextResponse.json({error: "ID inválido"}, {status: HTTP_STATUS.BAD_REQUEST});
    }

    const body = await request.json().catch(() => ({}));
    const raw = Array.isArray(body) ? body : (body?.churchIds ?? []);
    if (!Array.isArray(raw)) {
      return NextResponse.json({error: "Formato inválido"}, {status: HTTP_STATUS.BAD_REQUEST});
    }

    const churchIds: number[] = raw.map((v: any) => Number(v)).filter((v: any) => Number.isFinite(v));

    await FileVisibilityService.replaceForFile(fileId, churchIds);
    return NextResponse.json({success: true}, {status: HTTP_STATUS.OK});
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({
      error: "Internal server error",
      details: message
    }, {status: HTTP_STATUS.INTERNAL_SERVER_ERROR});
  }
}
