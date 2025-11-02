import {type NextRequest, NextResponse} from "next/server"
import {FileService as service} from "@/modules/storage-manager/services/fileService"
import {HTTP_STATUS} from "@/lib/http-status"
import {requireApiAccess} from "@/lib/permissionManager"
import {fileSchema} from "@/modules/storage-manager/validations/file";

/**
 * GET /api/storage-manager/[id]
 * Get a single storageManager by ID
 */
export async function GET(request: NextRequest, {params}: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "FILES");
  if (!auth.ok) return auth.response;

  try {
    const id = Number.parseInt(params.id);
    const data = await service.show(id);
    return NextResponse.json(data[0]);
  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}

/**
 * PUT /api/files/[id]
 * Update a file
 */
export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "FILES");
  if (!auth.ok) return auth.response;

  const {id} = await params;
  const body = await request.json();

  try {
    const partial = fileSchema.partial()
    const result = partial.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const data = await service.update(Number.parseInt(id), result.data, {request, userId: (auth as any).userId});

    return NextResponse.json(data[0], {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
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
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}
