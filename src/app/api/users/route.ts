import {type NextRequest, NextResponse} from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import {userSchema, usersQuerySchema} from "@/lib/validations"
import {UserService as service} from "@/services/userService"
import {HTTP_STATUS} from "@/lib/http-status"
import bcrypt from "bcrypt";
import {requireApiAccess} from "@/lib/permissionManager";

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "USERS");
  if (!auth.ok) return auth.response;

  const body = await request.json();

  try {
    const result = userSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const formatedData = {
      ...result.data,
      roleId: parseInt(result.data.roleId),
      password: await bcrypt.hash(result.data.password, 12)
    }

    const user = await service.store(formatedData, {request, userId: (auth as any).userId})

    return NextResponse.json({
      data: user,
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    return handleApiError(e, "users")
  }
}

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "USERS");
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    if (query.roleId) {
      const roleIdNumber = parseInt(query.roleId, 10)
      if (!isNaN(roleIdNumber)) {
        (query as any).roleId = roleIdNumber;
      }
    }

    const result = usersQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const {page, perPage, search, status, roleId} = result.data

    const filters: Record<string, any> = {};
    if (search) filters.search = search
    if (status) filters.status = status
    if (roleId) filters.roleId = roleId

    const {filters: scopedFilters} = await service.withChurchScope(request, filters)

    const users = await service.index(page, perPage, scopedFilters)
    return NextResponse.json(users, {status: HTTP_STATUS.OK});
  } catch (e) {
    return handleApiError(e, "users")
  }
}
