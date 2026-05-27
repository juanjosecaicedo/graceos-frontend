import { baseIncomeSchema } from "@/modules/incomes/validations";
import { HTTP_STATUS } from "@/lib/http-status";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { parseDate } from "@/lib/utils";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id: ID } = await params;
    const id = parseInt(ID);
    if (isNaN(id)) {
      return NextResponse.json({
        error: "ID inválido",
      }, {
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

    const parsedData = {
      ...result.data,
      amount: result.data?.amount?.toString()
    }


    return NextResponse.json({}, {
      status: HTTP_STATUS.OK,
    });
  } catch (e) {
    return handleApiError(e, "finances/incomes/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id: ID } = await params;
    const id = parseInt(ID);
    if (isNaN(id)) {
      return NextResponse.json({ error: "ID inválido" }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    return NextResponse.json({
      message: "Ingreso eliminado correctamente",
    }, {
      status: HTTP_STATUS.OK,
    })
  } catch (e) {
    return handleApiError(e, "finances/incomes/[id]")
  }
}