import { incomeSchema } from "@/modules/incomes/validations";
import { ExpenseService as service } from "@/services/expenseService";
import { HTTP_STATUS } from "@/lib/http-status";
import { NextRequest, NextResponse } from "next/server";
import { parseDate } from "@/lib/utils";
import { requireApiAccess } from "@/lib/permissionManager";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "EXPENSES");
  if (!auth.ok) return auth.response;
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

    const result = incomeSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      })
    }

    const data = await service.update(id, result.data);
    return new Response(JSON.stringify({ data }), {
      status: HTTP_STATUS.OK,
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al actualizar el gasto",
      details: e instanceof Error ? e.message : "Error desconocido",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "EXPENSES");
  if (!auth.ok) return auth.response;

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

    await service.destroy(id);
    return NextResponse.json({
      message: "Gasto eliminado correctamente",
    }, {
      status: HTTP_STATUS.OK,
    })
  } catch (e) {
    return NextResponse.json({
      error: "Error al eliminar el gasto",
      details: e instanceof Error ? e.message : "Error desconocido",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}