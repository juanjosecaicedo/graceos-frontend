import { type NextRequest, NextResponse } from "next/server"
import { RolePermissionService } from "@/services/rolePermissionService"
import { db } from "@/drizzle/db"
import { rolesPermissions } from "@/drizzle/schema"
import { and, eq } from "drizzle-orm"
import {requireApiAccess} from "@/lib/permissionManager";

/**
 * @swagger
 * /api/role-permissions/toggle:
 *   post:
 *     summary: Toggle a role permission (allowed/disallowed)
 *     tags: [Role Permissions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - roleId
 *               - permission
 *             properties:
 *               roleId:
 *                 type: integer
 *               permission:
 *                 type: string
 *     responses:
 *       200:
 *         description: Permission toggled successfully
 *       400:
 *         description: Invalid request data
 *       404:
 *         description: Role permission not found
 *       500:
 *         description: Internal server error
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "ROLE_PERMISSIONS");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json()
    const { roleId, permission } = body

    // Validate required fields
    if (!roleId || !permission) {
      return NextResponse.json(
        { error: 'roleId and permission are required' },
        { status: 400 }
      )
    }

    // Validate permission exists in system
    if (!RolePermissionService.isValidPermission(permission)) {
      return NextResponse.json(
        { error: `Invalid permission: ${permission}` },
        { status: 400 }
      )
    }

    // Check if role-permission combination exists
    const existingPermission = await db.query.rolesPermissions.findFirst({
      where: and(
        eq(rolesPermissions.roleId, Number(roleId)),
        eq(rolesPermissions.permission, permission)
      )
    })

    let result
    let newAllowedState

    if (existingPermission) {
      // Toggle existing permission
      newAllowedState = !existingPermission.allowed
      result = await RolePermissionService.update(existingPermission.id, {
        allowed: newAllowedState
      })
    } else {
      // Create new permission as allowed (since we're toggling from non-existent to allowed)
      newAllowedState = true
      result = await RolePermissionService.create({
        roleId: Number(roleId),
        permission,
        allowed: newAllowedState
      })
    }

    return NextResponse.json({
      data: result,
      allowed: newAllowedState,
      message: `Permission ${newAllowedState ? 'granted' : 'revoked'} successfully`
    })

  } catch (error: any) {
    console.error('Error toggling role permission:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}