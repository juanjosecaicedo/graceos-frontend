import { type NextRequest, NextResponse } from "next/server"
import { RolePermissionService } from "@/services/rolePermissionService"
import {getAllPermissions, requireApiAccess} from "@/lib/permissionManager"
import {PERMISSIONS} from "@/lib/permissions"

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "ROLE_PERMISSIONS");
  if (!auth.ok) return auth.response;

  try {
    const allPermissions = getAllPermissions()
    
    // Group permissions by entity
    const entitiesPermissions: Record<string, string[]> = {}
    Object.entries(PERMISSIONS).forEach(([entityName, entityPerms]) => {
      entitiesPermissions[entityName] = Object.values(entityPerms)
    })

    return NextResponse.json({
      permissions: allPermissions,
      entities: entitiesPermissions,
      total: allPermissions.length
    })
  } catch (error) {
    console.error('Error fetching permissions:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}


export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "ROLE_PERMISSIONS");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json()
    const { roleId, permission, allowed } = body

    // Validate required fields
    if (!roleId || !permission || typeof allowed !== 'boolean') {
      return NextResponse.json(
        { error: 'roleId, permission, and allowed are required' },
        { status: 400 }
      )
    }

    // Validate permission exists
    if (!RolePermissionService.isValidPermission(permission)) {
      return NextResponse.json(
        { error: `Invalid permission: ${permission}` },
        { status: 400 }
      )
    }

    const result = await RolePermissionService.create({
      roleId: Number(roleId),
      permission,
      allowed
    })

    return NextResponse.json({
      data: result,
      message: 'Permission updated successfully'
    }, { status: 201 })

  } catch (error: any) {
    console.error('Error creating/updating role permission:', error)
    
    // Handle duplicate key error (unique constraint violation)
    if (error.message?.includes('Duplicate entry')) {
      return NextResponse.json(
        { error: 'This role-permission combination already exists. Use PUT to update.' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}