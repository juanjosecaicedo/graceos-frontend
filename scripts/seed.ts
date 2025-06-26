import { db } from "../lib/db/connection"
import { users, roles } from "../lib/db/schemas"
import bcrypt from "bcryptjs"

async function seed() {
  try {
    console.log("🌱 Starting database seed...")

    // Limpiar tablas existentes
    console.log("Cleaning existing data...")
    await db.delete(users)
    await db.delete(roles)

    // Crear roles
    console.log("Creating roles...")
    const [adminRole, pastorRole, memberRole] = await db
      .insert(roles)
      .values([
        {
          name: "Administrador",
          permissions: ["*"],
          color: "#DC2626",
          system: 1,
        },
        {
          name: "Pastor",
          permissions: [
            "dashboard.read",
            "users.read",
            "users.write",
            "members.read",
            "members.write",
            "events.read",
            "events.write",
            "finances.read",
            "finances.write",
          ],
          color: "#7C3AED",
          system: 1,
        },
        {
          name: "Miembro",
          permissions: ["dashboard.read", "events.read", "news.read"],
          color: "#3B82F6",
          system: 1,
        },
      ])
      .returning()

    console.log("Roles created:", adminRole, pastorRole, memberRole)

    // Crear usuarios
    console.log("Creating users...")
    const hashedPassword = await bcrypt.hash("admin123", 10)
    const hashedPasswordPastor = await bcrypt.hash("password123", 10)
    const hashedPasswordMember = await bcrypt.hash("member123", 10)

    const createdUsers = await db
      .insert(users)
      .values([
        {
          email: "admin@iglesia.com",
          password: hashedPassword,
          firstName: "Admin",
          lastName: "Sistema",
          phone: "+1234567890",
          status: "active",
          roleId: adminRole.id,
        },
        {
          email: "pastor@iglesia.com",
          password: hashedPasswordPastor,
          firstName: "Juan",
          lastName: "Pérez",
          phone: "+1234567891",
          status: "active",
          roleId: pastorRole.id,
        },
        {
          email: "maria@iglesia.com",
          password: hashedPasswordMember,
          firstName: "María",
          lastName: "González",
          phone: "+1234567892",
          status: "active",
          roleId: memberRole.id,
        },
      ])
      .returning()

    console.log("Users created:", createdUsers.length)

    console.log("✅ Database seeded successfully!")
    console.log("\n🔑 Test credentials:")
    console.log("Admin: admin@iglesia.com / admin123")
    console.log("Pastor: pastor@iglesia.com / password123")
    console.log("Member: maria@iglesia.com / member123")
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    throw error
  }
}

// Ejecutar seed si se llama directamente
if (require.main === module) {
  seed()
    .then(() => {
      console.log("Seed completed")
      process.exit(0)
    })
    .catch((error) => {
      console.error("Seed failed:", error)
      process.exit(1)
    })
}

export default seed
