import {type NextRequest, NextResponse} from "next/server"
import {RoleService as service} from "@/services/roleService";
import {roleSchema} from "@/lib/validations";
import {getStatusMessage, HTTP_STATUS} from "@/lib/http-status";
import {requireApiAccess} from "@/lib/permissionManager";


export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "ROLES");
  if (!auth.ok) return auth.response;

  const {id: ID} = await params;
  const id = Number.parseInt(ID)
  const user = await service.show(id)
  return NextResponse.json(user)
}

export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "ROLES");
  if (!auth.ok) return auth.response;

  const {id} = await params;
  const body = await request.json()

  try {
    const partial = roleSchema.partial();
    const result = partial.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }

    const user = await service.update(Number.parseInt(id), result.data, {request, userId: (auth as any).userId})
    return NextResponse.json(user)

  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}

export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "ROLES");
  if (!auth.ok) return auth.response;

  try {
    const {id} = await params
    return await service.destroy(Number.parseInt(id), {request, userId: (auth as any).userId})
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: 400
    })
  }
}