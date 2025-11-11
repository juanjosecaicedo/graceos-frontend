import {NextRequest, NextResponse} from "next/server";
import {ChurchService as service} from "@/modules/churches/services/churchService"
import {churchQuerySchema, churchSchema} from "@/lib/validations";
import {HTTP_STATUS} from "@/lib/http-status";
import {parseDate} from "@/lib/utils";
import {requireApiAccess} from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "CHURCHES");
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = churchQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const {page, perPage, search, name, status, type} = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search
    if (name) filters.name = name
    if (type) filters.type = type
    if (status) filters.status = status

    const { filters: scopedFilters, user } = await service.withChurchScope(request, filters)
    if (!user.isGlobal) {
      //scopedFilters.parentChurchId = scopedFilters.churchId
    }

    const data = await service.index(page, perPage, scopedFilters)
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error",
      details: e instanceof Error ? e.message : "Error desconocido"
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "CHURCHES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    if (body.foundationDate) body.foundationDate = parseDate(body.foundationDate)

    const result = churchSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: "Error",
        details: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const event = await service.store(result.data, {request, userId: (auth as any).userId})
    return NextResponse.json({
      data: event
    }, {
      status: HTTP_STATUS.CREATED
    });

  } catch (e) {
    return NextResponse.json({
      error: e
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}
