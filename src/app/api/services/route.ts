import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { ServiceService as service } from "@/modules/services/services/serviceService"
import { serviceQuerySchema, serviceSchema } from "@/modules/services/validations";
import { HTTP_STATUS } from "@/lib/http-status";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "SERVICES");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = serviceQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: "Error en la validación de los parámetros de la consulta",
        details: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const { page, perPage, ...filters } = result.data

    const data = await service.index(page, perPage, filters, undefined, { request })
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "services")
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "SERVICES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const result = serviceSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: "Error en la validación",
        details: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const data = await service.store(result.data, { request, userId: (auth as any).userId });

    return NextResponse.json({
      data: data,
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    return handleApiError(e, "services")
  }
}
