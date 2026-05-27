import { expenseSchema } from "@/modules/expenses/validations";
import { HTTP_STATUS } from "@/lib/http-status";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { parseDate } from "@/lib/utils";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id: ID } = await params;
    const id = parseInt(ID);
    if (isNaN(id)) {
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

    const result = expenseSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      })
    }

    const formData = {
      ...result.data,
      amount: String(result.data.amount) || undefined
    }


    return new Response(JSON.stringify({}), {
      status: HTTP_STATUS.OK,
    });
  } catch (e) {
    return handleApiError(e, "finances/expenses/[id]")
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
      message: "Gasto eliminado correctamente",
    }, {
      status: HTTP_STATUS.OK,
    })
  } catch (e) {
    return handleApiError(e, "finances/expenses/[id]")
  }
}