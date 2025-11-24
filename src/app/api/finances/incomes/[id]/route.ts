import { baseIncomeSchema } from "@/modules/incomes/validations";
import { IncomeService as service } from "@/modules/incomes/services/incomeService";
import { HTTP_STATUS } from "@/lib/http-status";
import { NextRequest, NextResponse } from "next/server";
import { parseDate } from "@/lib/utils";
import { requireApiAccess } from "@/lib/permissionManager";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "INCOMES")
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

    const data = await service.update(id, parsedData);
    return NextResponse.json({ data }, {
      status: HTTP_STATUS.OK,
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al actualizar el ingreso",
      details: e instanceof Error ? e.message : "Error desconocido",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "INCOMES")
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

    await service.destroy(id);
    return NextResponse.json({
      message: "Ingreso eliminado correctamente",
    }, {
      status: HTTP_STATUS.OK,
    })
  } catch (e) {
    return NextResponse.json({
      error: "Error al eliminar el ingreso",
      details: e instanceof Error ? e.message : "Error desconocido",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}