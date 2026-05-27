import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import {
  communicationTemplatesSchema,
  communicationTemplatesSchemaQuerySchema
} from "@/lib/zod-validations";
import { getStatusMessage, HTTP_STATUS } from "@/lib/http-status";


export async function POST(request: NextRequest) {


  try {
    const body = await request.json();
    const result = communicationTemplatesSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }


    return NextResponse.json({
      data: {},
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    return handleApiError(e, "communication-templates")
  }
}

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({}, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });
  } catch (e) {
    return handleApiError(e, "communication-templates")
  }
}