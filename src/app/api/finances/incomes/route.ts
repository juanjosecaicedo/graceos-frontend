import {NextRequest, NextResponse} from "next/server";
import {getStatusMessage, HTTP_STATUS} from "@/lib/http-status";
import {incomeQuerySchema, incomeSchema} from "@/lib/validations";
import {IncomeService as service} from "@/services/incomeService";
import {parseDate} from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const {searchParams} = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries());
    const result = incomeQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    const {page, perPage, search, memberId} = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search;
    if (memberId) filters.memberId = memberId;

    const data = await service.index(page, perPage, filters)

    return NextResponse.json(data, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al obtener los ingresos",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (body.date) {
      body.date = parseDate(body.date)
    }

    const result = incomeSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }
    const formattedData = {
      ...result.data,
      date: parseDate(result.data.date) // Ensure date is a Date object
    }

    const data = await service.store(formattedData);
    return NextResponse.json({
      data
    }, {
      status: HTTP_STATUS.CREATED,
      statusText: getStatusMessage(HTTP_STATUS.CREATED)
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al crear el ingreso",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}