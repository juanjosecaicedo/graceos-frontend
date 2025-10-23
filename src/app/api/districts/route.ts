import {DistrictService as service} from "@/services/districtService"
import {NextRequest, NextResponse} from "next/server";
import {HTTP_STATUS} from "@/lib/http-status";
import {districtsQuerySchema, districtsSchema} from "@/lib/zod-validations/districts";
import {requireApiAccess} from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, 'DISTRICTS');
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries());
    const result = districtsQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const {page, perPage, search} = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search;
    const {filters: scopedFilters} = await service.withChurchScope(request, filters)
    const data = await service.index(page, perPage, scopedFilters)
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK,
    });

  } catch (e) {
    console.log(e)
    return NextResponse.json({
      error: 'Invalid request',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, 'DISTRICTS');
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    const result = districtsSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const data = await service.store(result.data);
    return NextResponse.json({
      data: data,
    }, {
      status: HTTP_STATUS.CREATED,
    });
  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}