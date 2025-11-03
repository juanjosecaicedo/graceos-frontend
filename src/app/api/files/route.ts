import {type NextRequest, NextResponse} from "next/server"
import {fileSchema, fileQuerySchema} from "@/modules/storage-manager/validations/file"
import {FileService as service} from "@/modules/storage-manager/services/fileService"
import {HTTP_STATUS} from "@/lib/http-status"
import {requireApiAccess} from "@/lib/permissionManager"

/**
 * POST /api/storage-manager
 * Create a new storageManager
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "FILES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const result = fileSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const storageManager = await service.store(result.data, {request, userId: (auth as any).userId});

    return NextResponse.json({
      data: storageManager,
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}

/**
 * GET /api/storage-manager
 * Get all files with pagination and filters
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "FILES");
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url);

    const query = Object.fromEntries(searchParams.entries());
    const result = fileQuerySchema.safeParse(query);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const {page, perPage, search, folderId} = result.data;

    const filters: Record<string, any> = {};
    if (search) filters.search = search;
    if (folderId) filters.folderId = folderId;

    const data = await service.index(page, perPage, filters);
    return NextResponse.json(data, {status: HTTP_STATUS.OK});
  } catch (e) {
    return NextResponse.json({
      error: "Internal server error",
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}
