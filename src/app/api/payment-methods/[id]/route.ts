import {paymentMethodSchema} from "@/lib/validations";
import {PaymentMethodService as service} from "@/services/paymentMethodService";
import {HTTP_STATUS} from "@/lib/http-status";
import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";

export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "PASTORAL_AGENDA");
  if (!auth.ok) return auth.response;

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

    const partial = paymentMethodSchema.partial()
    const result = partial.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      })
    }

    const data = await service.update(id, result.data, {request, userId: (auth as any).userId});
    return new Response(JSON.stringify({data}), {
      status: HTTP_STATUS.OK,
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al actualizar el metodo de pago",
      details: e instanceof Error ? e.message : "Error desconocido",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}

export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "PASTORAL_AGENDA");
  if (!auth.ok) return auth.response;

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

    await service.destroy(id, {request, userId: (auth as any).userId});
    return NextResponse.json({
      message: "Metodo de pago eliminado correctamente",
    }, {
      status: HTTP_STATUS.OK,
    })
  } catch (e) {
    return NextResponse.json({
      error: "Error al eliminar el metodo de pago",
      details: e instanceof Error ? e.message : "Error desconocido",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      headers: {'Content-Type': 'application/json'},
    })
  }
}