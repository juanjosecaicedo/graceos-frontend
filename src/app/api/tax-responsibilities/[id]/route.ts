import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";
import {HTTP_STATUS} from "@/lib/http-status";
import {ResponsibilityService as service} from "@/modules/commercial-users/services/responsibilityService";
import {taxResponsibilitySchema} from "@/modules/commercial-users/validations/tax-responsibilities";

export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "RESPONSIBILITIES");
  if (!auth.ok) return auth.response;
  const {id: ID} = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    {error: "Invalid id"},
    {status: HTTP_STATUS.BAD_REQUEST}
  )

  try {
    const data = await service.show(Number(ID))
    return NextResponse.json({data: data[0] || null}, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "RESPONSIBILITIES");
  if (!auth.ok) return auth.response;
  const {id: ID} = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    {error: "Invalid id"},
    {status: HTTP_STATUS.BAD_REQUEST}
  )

  try {
    const body = await request.json()
    const partial = taxResponsibilitySchema.partial();
    const result = partial.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const data = await service.update(Number(ID), result.data, {request, userId: (auth as any).userId})
    return NextResponse.json({data}, {
      status: HTTP_STATUS.OK
    })

  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "RESPONSIBILITIES");
  if (!auth.ok) return auth.response;
  const {id: ID} = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    {error: "Invalid id"},
    {status: HTTP_STATUS.BAD_REQUEST}
  )

  try {
    const user = await service.show(Number(ID))
    if (!user[0]) return NextResponse.json({error: "No se encontró el registro"}, {status: HTTP_STATUS.NOT_FOUND})

    console.log(ID)
    const data = await service.destroy(Number(ID), {request, userId: (auth as any).userId})
    return NextResponse.json({data}, {
      status: HTTP_STATUS.OK
    })


  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}