import {NextRequest, NextResponse} from "next/server";
import {ChurchService as service} from "@/modules/churches/services/churchService";
import {updateChurchSchema} from "@/lib/validations";
import {HTTP_STATUS} from "@/lib/http-status";
import {parseDate} from "@/lib/utils";
import {requireApiAccess} from "@/lib/permissionManager";

export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "CHURCHES");
  if (!auth.ok) return auth.response;

  try {
    const {id} = await params

    const userId = Number.parseInt(id)
    if (isNaN(userId)) return NextResponse.json({
      error: "Invalid id",
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    })
    const event = await service.show(userId)
    return NextResponse.json(event, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return NextResponse.json({
      error: "Error ",
      details: e instanceof Error ? e.message : "Error desconocido"
    })
  }
}

export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "CHURCHES");
  if (!auth.ok) return auth.response;
  const {id: ID} = await params
  const id = Number.parseInt(ID)

  try {
    const body = await request.json()
    if (body.foundationDate) body.foundationDate = parseDate(body.foundationDate)

    const result = updateChurchSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const event = await service.update(id, result.data, {request, userId: (auth as any).userId})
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

export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "CHURCHES");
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
      error: "Error",
      details: e instanceof Error ? e.message : "Error desconocido"
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}
