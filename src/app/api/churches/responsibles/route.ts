import {NextRequest, NextResponse} from "next/server";
import {ChurchService as service} from "@/modules/churches/services/churchService"
import {churchQuerySchema, churchSchema} from "@/lib/validations";
import {HTTP_STATUS} from "@/lib/http-status";

export async function GET(request: NextRequest) {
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

    const data = await service.getAllResponsibles(page, perPage, filters)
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
