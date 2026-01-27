import {NextRequest, NextResponse} from "next/server";
import {NewsService as service} from "@/modules/news/services/newsService"
import {newsQuerySchema, newsSchema} from "@/modules/news/validations";
import {HTTP_STATUS} from "@/lib/http-status";
import {parseDate} from "@/lib/utils";
import {getCurrentUser} from "@/lib/server-auth";
import {requireApiAccess} from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "NEWS");
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = newsQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const {page, perPage, search, category} = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search
    if (category) filters.category = category

    const data = await service.index(page, perPage, filters)
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return NextResponse.json({
      error: e
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "NEWS");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    if (body.date) {
      body.date = parseDate(body.date)
    }
    const result = newsSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const user = await getCurrentUser()
    if (!user) {
      throw new Error("No hay usuario autenticado")
    }

    const formatedData = {
      ...result.data,
      createdBy: parseInt(user.userId),
    }

    const event = await service.store(formatedData, {request, userId: (auth as any).userId})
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
