import {baseIncomeSchema} from "@/lib/validations";
import {IncomeService as service} from "@/modules/incomes/services/incomeService";
import {HTTP_STATUS} from "@/lib/http-status";
import {NextResponse} from "next/server";
import {parseDate} from "@/lib/utils";

export async function PUT(request: Request, {params}: { params: Promise<{ id: string }> }) {
  try {
    const {id: ID} = await params;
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

    const partial = baseIncomeSchema.partial()
    const result = partial.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      })
    }

    const data = await service.update(id, result.data);
    return new Response(JSON.stringify({data}), {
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

export async function DELETE(request: Request, {params}: { params: Promise<{ id: string }> }) {
  try {
    const {id: ID} = await params;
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
      headers: {'Content-Type': 'application/json'},
    })
  }
}