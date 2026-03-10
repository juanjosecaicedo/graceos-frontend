import {type NextRequest, NextResponse} from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import {FileService as service} from "@/modules/storage-manager/services/fileService"
import {HTTP_STATUS} from "@/lib/http-status"
import {requireApiAccess} from "@/lib/permissionManager"

/**
 * GET /api/storage-manager/[id]
 * Get a single storageManager by ID
 */
export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "FILES");
  if (!auth.ok) return auth.response;

  try {
    const {id: ID} = await params;
    const id = Number.parseInt(ID);
    const data = await service.show(id);
    return NextResponse.json(data[0]);
  } catch (e) {
    return handleApiError(e, "files/[id]")
  }
}

/**
 * DELETE /api/files/[id]
 * Delete a file by ID
 */
export async function DELETE(request: NextRequest, {params}: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "FILES");
  if (!auth.ok) return auth.response;

  const id = Number.parseInt(params.id);

  try {
    const result = await service.destroy(id, {request, userId: (auth as any).userId});
    return NextResponse.json({
      result
    });
  } catch (e) {
    return handleApiError(e, "files/[id]")
  }
}
