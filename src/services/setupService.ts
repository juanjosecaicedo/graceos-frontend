import { db } from "@/drizzle/db"
import { users, churches, paymentMethods, roles, rolesPermissions } from "@/drizzle/schema"
import { count, eq, and } from "drizzle-orm"
import { RoleService } from "@/services/roleService"
import { RolePermissionService } from "@/services/rolePermissionService"
import { getAllPermissions } from "@/lib/permissionManager"
import { UserService } from "@/services/userService"
import { ChurchService } from "@/modules/churches/services/churchService"
import { PaymentMethodService } from "@/services/paymentMethodService"
import { configManager } from "@/services/configManager"
import type { SetupFormValues } from "@/modules/setup/validations/setupFormValidation"

export const SetupService = {
  async isConfigured() {
    try {
      const [userCount] = await db.select({ value: count() }).from(users)
      const [churchCount] = await db.select({ value: count() }).from(churches)
      const [paymentMethodCount] = await db.select({ value: count() }).from(paymentMethods)

      return userCount.value > 0 && churchCount.value > 0 && paymentMethodCount.value > 0
    } catch (error) {
      console.error("Error checking setup status:", error)
      return false
    }
  },

  async performSetup(data: SetupFormValues) {
    // 1. Ensure ADMINISTRADOR role exists
    let adminRole: any = await db.query.roles.findFirst({
      where: eq(roles.name, "ADMINISTRADOR")
    })

    if (!adminRole) {
      adminRole = await RoleService.store({
        name: "ADMINISTRADOR",
        color: "#EF4444",
        systemRole: true
      })
    }

    if (!adminRole) {
      throw new Error("No se pudo crear el rol de ADMINISTRADOR")
    }

    // 2. Assign permissions
    const allPermissions = getAllPermissions()
    for (const permission of allPermissions) {
      const existing = await db.query.rolesPermissions.findFirst({
        where: and(
          eq(rolesPermissions.roleId, adminRole.id),
          eq(rolesPermissions.permission, permission)
        )
      })

      if (!existing) {
        await RolePermissionService.create({
          roleId: adminRole.id,
          permission: permission,
          allowed: true
        })
      }
    }

    // 3. Create Church
    const church = await ChurchService.store({
      name: data.church.name,
      address: data.church.address,
      city: data.church.city,
      type: data.church.type,
      state: data.church.state || "",
      email: data.church.email || "",
      phone: data.church.phone || "",
      foundationDate: new Date(data.church.foundationDate),
      status: "activa",
      responsibleId: null,
      assistantId: null,
    })

    // 4. Create Admin User
    await UserService.store({
      email: data.admin.email,
      firstName: data.admin.firstName,
      lastName: data.admin.lastName,
      phone: data.admin.phone,
      password: data.admin.password,
      roleId: adminRole.id,
      status: "activo",
      isGlobal: true,
      requestNewPassword: false
    })

    // 5. Create Payment Methods
    for (const methodName of data.paymentMethods) {
      await PaymentMethodService.store({
        name: methodName,
        description: `Método de pago ${methodName}`,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }

    // 6. Save Detalle Config (Core Config Data)
    await configManager.setMultiple(data.churchDetails)

    return { success: true }
  }
}
