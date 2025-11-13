import {type NextRequest, NextResponse} from "next/server"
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
    return NextResponse.json({
      error: "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

/**
 * PUT /api/folder/[id]
 * Update a folder by ID
 */
export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "FOLDERS");
  if (!auth.ok) return auth.response;

  const {id} = await params;
  const body = await request.json();

  try {
    const partialData = folderSchema.partial();
    const result = partialData.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const folder = await service.update(Number.parseInt(id), result.data, {
      request,
      userId: (auth as any).userId
    });

    return NextResponse.json(folder[0], {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return NextResponse.json({
      error: "Internal server error",
      details: e instanceof Error ? e.message : "Unknown error",
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }
}

/**
 * DELETE /api/folder/[id]
 * Delete a folder by ID
 */
export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "FOLDERS");
  if (!auth.ok) return auth.response;

  const {id: ID} = await params;
  const id = Number.parseInt(ID);

  try {
    const result = await service.destroy(id, {request, userId: (auth as any).userId});
    return NextResponse.json({
      result
    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }
}
