import {NextRequest, NextResponse} from "next/server";
import {ServiceService as service} from "@/services/serviceService"
import {serviceQuerySchema, serviceSchema} from "@/lib/validations";
import {HTTP_STATUS} from "@/lib/http-status";
import {DrizzleQueryError} from "drizzle-orm/errors";
import {requireApiAccess} from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "SERVICES");
  if (!auth.ok) return auth.response;
  try {
    const {searchParams} = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = serviceQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: "Error en la validación de los parámetros de la consulta",
        details: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const {page, perPage, search, name, day} = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search
    if (name) filters.name = name
    if (day) filters.day = day

    const { filters: scopedFilters } = await service.withChurchScope(request, filters)

    const data = await service.index(page, perPage, scopedFilters)
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return NextResponse.json({
      error: e
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "SERVICES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const result = serviceSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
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
      day: Number.parseInt(result.data.day)
    };

    if (!result.data.churchId && user.churchId) {
      formattedData.churchId = user.churchId
    }
    // @ts-ignore
    try {
      const event = await service.store(formattedData, {request, userId: (auth as any).userId})
      return NextResponse.json({
        data: event
      }, {
        status: HTTP_STATUS.CREATED
      });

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
      error: e
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}
