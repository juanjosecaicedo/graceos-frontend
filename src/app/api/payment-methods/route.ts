import {NextRequest, NextResponse} from "next/server";
import {getStatusMessage, HTTP_STATUS} from "@/lib/http-status";
import {paymentMethodSchema} from "@/lib/validations";
import {PaymentMethodService as service} from "@/services/paymentMethodService";
import {requireApiAccess} from "@/lib/permissionManager";
import {baseQuerySchema} from "@/lib/zod-validations/base";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "PASTORAL_AGENDA");
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries());
    const result = baseQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    const {page, perPage, search} = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search;

    const data = await service.index(page, perPage, filters)

    return NextResponse.json(data, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al obtener los metodos de pago",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "PASTORAL_AGENDA");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    if (body.date) {
      body.date = new Date(body.date)
    }

    const result = paymentMethodSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }


    const data = await service.store(result.data, {request, userId: (auth as any).userId});
    return NextResponse.json({
      data
    }, {
      status: HTTP_STATUS.CREATED,
      statusText: getStatusMessage(HTTP_STATUS.CREATED)
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al crear el metodo de pago",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}