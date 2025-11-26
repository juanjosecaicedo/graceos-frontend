import { NextRequest, NextResponse } from "next/server";
import { EventService as service } from "@/modules/events/services/eventService"
import { eventSchema } from "@/modules/events/validations"
import { HTTP_STATUS } from "@/lib/http-status";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: ID } = await params;

    const eventId = Number.parseInt(ID)

    if (isNaN(eventId)) {
      return NextResponse.json({
        error: "Invalid id",
        details: "El id proporcionado no es válido"
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const event = await service.show(eventId)
    return NextResponse.json(event, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return NextResponse.json({
      error: "Ha ocurrido un error ",
      details: e instanceof Error ? e.message : "Error desconocido"
    })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "EVENTS");
  if (!auth.ok) return auth.response;

  const p = await params
  const id = Number.parseInt(p.id)
  if (isNaN(id)) {
    return NextResponse.json({
      error: "Invalid id",
      details: "El id proporcionado no es válido"
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    })
  }
  try {
    const body = await request.json()
    const partialData = eventSchema.partial()
    const result = partialData.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const formattedData = {
      ...result.data,
      start: new Date(`${result.data.start}:00Z`),
      end: new Date(`${result.data.end}:00Z`)
    };

    const event = await service.update(id, formattedData, { request, userId: (auth as any).userId })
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

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "EVENTS");
  if (!auth.ok) return auth.response;
  const { id: ID } = await params
  const id = Number.parseInt(ID)
  if (isNaN(id)) {
    return NextResponse.json({
      error: "Invalid id",
      details: "El id proporcionado no es válido"
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    })
  }

  try {
    const event = await service.destroy(id, { request, userId: (auth as any).userId })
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
