import { baseIncomeSchema } from "@/modules/incomes/validations";
import { HTTP_STATUS } from "@/lib/http-status";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { parseDate } from "@/lib/utils";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {

  try {
    const { id } = await params;
    const idInt = parseInt(id);
    if (isNaN(idInt)) {
      return new Response(JSON.stringify({
        error: "ID inválido",
      }), {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const body = await request.json();
    if (body.date) {
      body.date = parseDate(body.date)
    }

    const partial = baseIncomeSchema.partial()
    const result = partial.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      })
    }

    return new Response(JSON.stringify({ data: {} }), {
      status: HTTP_STATUS.OK,
    });
  } catch (e) {
    return handleApiError(e, "finances/donations/campaigns/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {

  try {
    const { id } = await params;
    const idInt = parseInt(id);
    if (isNaN(idInt)) {
      return NextResponse.json({ error: "ID inválido" }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    return NextResponse.json({
      message: "Campaña eliminado correctamente",
    }, {
      status: HTTP_STATUS.OK,
    })
  } catch (e) {
    return handleApiError(e, "finances/donations/campaigns/[id]")
  }
}