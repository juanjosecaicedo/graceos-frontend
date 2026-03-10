import {type NextRequest, NextResponse} from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import {roleQuerySchema, roleSchema} from "@/lib/validations";
import {RoleService as service} from "@/services/roleService";
import {requireApiAccess} from "@/lib/permissionManager";


export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "ROLES");
  if (!auth.ok) return auth.response;

  const body = await request.json()
  try {
    const result = roleSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({error: result.error.format(), status: 400})
    }
    const data = await service.store(result.data, {request, userId: (auth as any).userId})
    return NextResponse.json({
      data,
      status: 201
    })
  } catch (e) {
    return handleApiError(e, "roles")
  }
}

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "ROLES");
  if (!auth.ok) return auth.response;
  const {searchParams} = new URL(request.url)
  const query = Object.fromEntries(searchParams.entries())

  try {
    const result = roleQuerySchema.safeParse(query)
    if (!result.success) {
      return NextResponse.json({error: result.error.format(), status: 400})
    }

    const {page, perPage, search} = result.data

    const roles = await service.index(page, perPage, {search})

    return NextResponse.json(roles)

  } catch (e) {
    NextResponse.json({error: "Error interno del servidor"}, {status: 500})
  }
}