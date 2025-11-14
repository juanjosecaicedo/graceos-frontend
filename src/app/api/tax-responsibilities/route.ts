import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";
import {HTTP_STATUS} from "@/lib/http-status";
import {ResponsibilityService as service} from "@/modules/commercial-users/services/responsibilityService";
import {taxResponsibilityQuerySchema} from "@/modules/commercial-users/validations/tax-responsibilities"

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "RESPONSIBILITIES");
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries())

    const result = taxResponsibilityQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const {page, perPage, search} = result.data;

    const filters: Record<string, any> = {};
    if (search) filters.search = search

    const data = await service.index(page, perPage, filters)
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    });

  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "RESPONSIBILITIES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const result = taxResponsibilityQuerySchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }
    const data = await service.store(body, {request, userId: (auth as any).userId})
    return NextResponse.json({
      data
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}