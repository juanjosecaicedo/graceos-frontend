import {type NextRequest, NextResponse} from "next/server"
import {folderQuerySchema, folderSchema} from "@/modules/storage-manager/validations/folder"
import {FolderService as service} from "@/modules/storage-manager/services/folderService"
import {HTTP_STATUS} from "@/lib/http-status"
import {requireApiAccess} from "@/lib/permissionManager"

/**
 * POST /api/folders
 * Create a new folder
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "FOLDERS");
  if (!auth.ok) return auth.response;

  const body = await request.json();

  try {
    const result = folderSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const folder = await service.store(result.data, {request, userId: (auth as any).userId});

    return NextResponse.json({
      data: folder,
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
 * GET /api/folders
 * Get all folders with pagination and filters
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "FOLDERS");
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url);

    const query = Object.fromEntries(searchParams.entries());
    const result = folderQuerySchema.safeParse(query);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const {page, perPage, search, parentId} = result.data;

    const filters: Record<string, any> = {};
    if (search) filters.search = search;
    if (parentId) {
      if (parentId === "null") {
        filters.notParentId = true
      } else {
        filters.parentId = Number.parseInt(parentId)
      }
    }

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
