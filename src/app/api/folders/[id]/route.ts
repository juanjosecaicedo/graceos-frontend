import {type NextRequest, NextResponse} from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import {FolderService as service} from "@/modules/storage-manager/services/folderService"
import {folderSchema} from "@/modules/storage-manager/validations/folder"
import {HTTP_STATUS} from "@/lib/http-status"
import {requireApiAccess} from "@/lib/permissionManager"

/**
 * GET /api/folder/[id]
 * Get a single storageManager by ID
 */
export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "FOLDERS");
  if (!auth.ok) return auth.response;

  try {
    const {id: ID} = await params;
    const id = Number.parseInt(ID);
    const storageManager = await service.show(id);
    return NextResponse.json(storageManager);
  } catch (e) {
    return handleApiError(e, "folders/[id]")
  }
}

/**
 * PUT /api/folder/[id]
 * Update a folder by ID
 */
export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "FOLDERS");
  if (!auth.ok) return auth.response;

  try {
    const {id} = await params;
    const body = await request.json();
    const result = folderSchema.partial().safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.format() }, { status: HTTP_STATUS.BAD_REQUEST });
    }

    const folder = await service.update(Number.parseInt(id), result.data, {
      request,
      userId: (auth as any).userId
    });

    return NextResponse.json(folder, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "folders/[id]")
  }
}

/**
 * DELETE /api/folder/[id]
 * Delete a folder by ID
 */
export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "FOLDERS");
  if (!auth.ok) return auth.response;

  try {
    const {id: ID} = await params;
    const id = Number.parseInt(ID);
    const result = await service.destroy(id, {request, userId: (auth as any).userId});
    return NextResponse.json({
      result
    });
  } catch (e) {
    return handleApiError(e, "folders/[id]")
  }
}
