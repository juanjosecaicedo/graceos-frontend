import dotenv from "dotenv"

// Load environment variables first
dotenv.config()


import { db } from "@/drizzle/db"
import { roles, rolesPermissions } from "@/drizzle/schema"
import { RoleService } from "@/services/roleService"
import { UserService } from "@/services/userService"
import { RolePermissionService } from "@/services/rolePermissionService"
import { getAllPermissions } from "@/lib/permissionManager"
import { eq, and } from "drizzle-orm"
import { PaymentMethodService } from "@/services/paymentMethodService";
import { DonationCampaignsCategoryService } from "@/services/donationCampaignsCategoryService";
import { EventService } from "@/modules/events/services/eventService";
import { COLORS, DEFAULT_COLOR } from "@/lib/utils";
import { ChurchService } from "@/modules/churches/services/churchService";


async function setup() {
  try {
    console.log("🚀 Starting setup process...")

    // 1. Check if ADMINISTRATOR role exists
    console.log("🔍 Checking if ADMINISTRATOR role exists...")
    const existingRole = await db.query.roles.findFirst({
      where: eq(roles.name, "ADMINISTRADOR")
    })

    let adminRole
    if (existingRole) {
      console.log("✅ ADMINISTRATOR role already exists")
      adminRole = existingRole
    } else {
      // Create ADMINISTRATOR role
      console.log("📝 Creating ADMINISTRATOR role...")
      adminRole = await RoleService.store({
        name: "ADMINISTRADOR",
        color: "#EF4444",
        systemRole: true
      })
      console.log("✅ ADMINISTRATOR role created successfully")
    }

    let church;
    const existingChurch = await db.query.churches.findFirst()
    if (existingChurch) {
      church = existingChurch
    } else {
      church = await ChurchService.store({
        name: "Iglesia Central",
        address: "Calle 123, 12345",
        city: "Ciudad",
        type: "iglesia",
        state: "Estado",
        status: "activa",
        email: "igleciacentral@mail.com",
        phone: "+57 322 212 2122",
        foundationDate: new Date(),
        responsibleId: null,
        assistantId: null,
      })
    }

    // 2. Assign all permissions to ADMINISTRATOR role
    console.log("🔐 Assigning all permissions to ADMINISTRATOR role...")
    const allPermissions = getAllPermissions()

    for (const permission of allPermissions) {
      // Check if permission already exists for this role
      const existingPermission = await db.query.rolesPermissions.findFirst({
        where: and(
          eq(rolesPermissions.roleId, adminRole.id),
          eq(rolesPermissions.permission, permission)
        )
      })

      if (!existingPermission) {
        await RolePermissionService.create({
          roleId: adminRole.id,
          permission: permission,
          allowed: true
        })
      }
    }
    console.log(`✅ Assigned ${allPermissions.length} permissions to ADMINISTRATOR role`)

    // 3. Check if admin user exists
    console.log("👤 Checking if admin user exists...")
    const existingUser = await UserService.getByEmail("admin@iglesia.com")

    if (existingUser && existingUser.length > 0) {
      console.log("✅ Admin user already exists")
    } else {
      // Create admin user
      console.log("👤 Creating admin user...")

      await UserService.store({
        email: "admin@iglesia.com",
        firstName: "Admin",
        lastName: "Sistema",
        phone: "+1234567890",
        status: "activo",
        password: "admin123",
        roleId: adminRole.id,
        isGlobal: true,
        requestNewPassword: false
      })
      console.log("✅ Admin user created successfully")
    }

    console.log("\n🎉 Setup completed successfully!")
    console.log("\n🔑 Admin credentials:")
    console.log("Email: admin@iglesia.com")
    console.log("Password: admin123")
    console.log("\n⚠️  Please change the default password after first login")

    const paymentMethods = await db.query.paymentMethods.findMany()
    if (paymentMethods.length === 0) {
      console.log("💳 No payment methods found, creating default method...")
      await PaymentMethodService.store({
        name: "Tarjeta de Crédito/Débito",
        description: "Método de pago con tarjeta",
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      await PaymentMethodService.store({
        name: "Efectivo",
        description: "Método de pago con efectivo",
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      })

      console.log("✅ Default payment method created")
    }

    const fundraisingCampaignsCategories = await db.query.donationCampaignCategories.findMany()
    if (fundraisingCampaignsCategories.length === 0) {
      console.log("🎯 No fundraising campaign categories found, creating default category...")
      await DonationCampaignsCategoryService.store({
        name: "Misión",
        description: "Categoría misión para campañas de recaudación",
        color: COLORS[0].value,
        visible: true,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      await DonationCampaignsCategoryService.store({
        name: "Especial",
        description: "Categoría especial para campañas de recaudación",
        color: COLORS[1].value,
        visible: true,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      await DonationCampaignsCategoryService.store({
        name: "Emergencia",
        description: "Categoría emergencia para campañas de recaudación",
        color: DEFAULT_COLOR,
        visible: true,
        createdAt: new Date(),
        updatedAt: new Date()
      })

      console.log("✅ Default fundraising campaign category created")
    }

    const events = await db.query.events.findMany()
    if (events.length === 0) {
      await EventService.store({
        title: "Culto Dominical",
        status: "Completado",
        description: "Servicio dominical regular con alabanza y predicación",
        category: "culto",
        location: "Local Principal",
        expectedAttendees: 150,
        start: new Date(),
        end: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }

  } catch (error) {
    console.error("❌ Error during setup:", error)
    throw error
  }
}

// Execute setup if called directly
if (require.main === module) {
  setup()
    .then(() => {
      console.log("Setup completed")
      process.exit(0)
    })
    .catch((error) => {
      console.error("Setup failed:", error)
      process.exit(1)
    })
}

export default setup
