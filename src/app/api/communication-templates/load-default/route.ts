import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";

export async function POST(request: NextRequest) {
  try {
    return NextResponse.json({
      data: {},
      message: 'Plantillas cargadas correctamente',
    }, {
      status: HTTP_STATUS.CREATED,
    })

  } catch (e) {
    return handleApiError(e, "communication-templates/load-default")
  }
}