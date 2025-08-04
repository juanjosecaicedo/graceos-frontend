import {NextRequest, NextResponse} from "next/server";
import {QRService as service} from "@/services/qRService"
import {qrQuerySchema, qrCodeSchema} from "@/lib/validations";
import {HTTP_STATUS} from "@/lib/http-status";

export async function GET(request: NextRequest) {
  try {
    const {searchParams} = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = qrQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const {page, perPage, search} = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search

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
  try {
    const body = await request.json();

    const result = qrCodeSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const event = await service.store(result.data)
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
