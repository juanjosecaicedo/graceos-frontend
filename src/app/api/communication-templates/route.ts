import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";
import {
  communicationTemplatesSchema,
  communicationTemplatesSchemaQuerySchema
} from "@/lib/zod-validations";
import {getStatusMessage, HTTP_STATUS} from "@/lib/http-status";
import {CommunicationTemplateService as service} from "@/services/communicationTemplateService";

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "COMMUNICATION_TEMPLATES");
  if (!auth.ok) return auth.response;

  const body = await request.json();

  try {
    const result = communicationTemplatesSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const data = await service.store(result.data, {request, userId: (auth as any).userId})

    return NextResponse.json({
      data: data,
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "COMMUNICATION_TEMPLATES");
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries());
    const result = communicationTemplatesSchemaQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    const {page, perPage, search} = result.data
    let filters: Record<string, any> = {};
    if (search) filters.search = search;

    if (result.data.churchId && result.data.churchId !== '') {
      filters.churchIds = [Number.parseInt(result.data.churchId)]
    } else {
      const {filters: scopedFilters} = await service.withChurchScope(request, filters)
      filters = scopedFilters;
    }

    const data = await service.index(page, perPage, filters)
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al obtener las plantillas de comunicación",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    });
  }
}