import {NextRequest, NextResponse} from "next/server";
import {ServiceService as service} from "@/services/serviceService";
import {serviceSchema} from "@/lib/validations";
import {HTTP_STATUS} from "@/lib/http-status";
import {DrizzleQueryError} from "drizzle-orm/errors";
import {requireApiAccess} from "@/lib/permissionManager";

export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "SERVICES");
  if (!auth.ok) return auth.response;

  try {
    const {id} = await params
    const userId = Number.parseInt(id)
    const event = await service.show(userId)
    return NextResponse.json(event, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return NextResponse.json({
      error: "Error",
      details: e instanceof Error ? e.message : "Error desconocido"
    })
  }
}

export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "SERVICES");
  if (!auth.ok) return auth.response;
  const {id: ID} = await params
  const id = Number.parseInt(ID)

  try {
    const body = await request.json()
    const partialData = serviceSchema.partial()
    const result = partialData.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: "Error",
        detail: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const user = await service.auth(request)
    if (!user) {
      return NextResponse.json({
        error: "No hay usuario autenticado"
      }, {
        status: HTTP_STATUS.UNAUTHORIZED
      })
    }


    const formattedData = {
      ...result.data,
      day: result.data.day ? Number.parseInt(result.data.day) : undefined,
    };

    if (!result.data.churchId && user.churchIds && user.churchIds.length == 1) {
      formattedData.churchId = user.churchIds[0]
    }

    try {
      const event = await service.update(id, formattedData, {request, userId: (auth as any).userId})
      return NextResponse.json(event, {
        status: HTTP_STATUS.OK
      })
    } catch (e) {
      if (e instanceof DrizzleQueryError) {
        // @ts-ignore
        if (e.cause?.code === "ER_DUP_ENTRY") {
          return NextResponse.json({
            error: "Ya existe un servicio con esa combinación de nombre, hora, día e iglesia"
          }, {
            status: HTTP_STATUS.CONFLICT
          });
        }

        // Otros errores de base de datos
        return NextResponse.json({
          error: "Error en la base de datos"
        }, {
          status: HTTP_STATUS.INTERNAL_SERVER_ERROR
        });
      }
    }
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "SERVICES");
  if (!auth.ok) return auth.response;

  const {id: ID} = await params
  const id = Number.parseInt(ID)
  try {
    const event = await service.destroy(id, {request, userId: (auth as any).userId})
    return NextResponse.json(event, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}
