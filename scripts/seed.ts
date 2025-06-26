import { db } from "@/lib/db/connection"
import { users, roles } from "@/lib/db/schemas"
import bcrypt from "bcryptjs"

async function seed() {
  try {
    console.log("🌱 Starting database seed...")

    // Crear roles del sistema
    console.log("Creating system roles...")

    await db
      .insert(roles)
      .values([
        {
          id: "admin",
          name: "Administrador",
          description: "Acceso completo al sistema",
          permissions: ["*"],
          color: "#ef4444",
          isSystemRole: true,
          priority: 10,
        },
        {
          id: "pastor",
          name: "Pastor",
          description: "Permisos pastorales y administrativos",
          permissions: [
            "dashboard.read",
            "members.read",
            "members.write",
            "events.read",
            "events.write",
            "posts.read",
            "posts.write",
            "conferences.read",
            "conferences.write",
            "spiritual-tracking.read",
            "spiritual-tracking.write",
            "pastoral-agenda.read",
            "pastoral-agenda.write",
            "teams.read",
            "news.read",
            "news.write",
          ],
          color: "#3b82f6",
          isSystemRole: true,
          priority: 9,
        },
        {
          id: "worship-leader",
          name: "Líder de Alabanza",
          description: "Gestión de eventos y equipos de alabanza",
          permissions: [
            "dashboard.read",
            "events.read",
            "events.write",
            "teams.read",
            "teams.write",
            "members.read",
            "library.read",
          ],
          color: "#10b981",
          isSystemRole: false,
          priority: 7,
        },
        {
          id: "member",
          name: "Miembro",
          description: "Acceso básico para miembros",
          permissions: ["dashboard.read", "events.read", "news.read", "posts.read", "library.read"],
          color: "#6b7280",
          isSystemRole: true,
          priority: 3,
        },
        {
          id: "visitor",
          name: "Visitante",
          description: "Acceso limitado para visitantes",
          permissions: ["dashboard.read", "events.read", "news.read"],
          color: "#9ca3af",
          isSystemRole: true,
          priority: 1,
        },
      ])
      .onDuplicateKeyUpdate({
        set: {
          name: roles.name,
          description: roles.description,
          permissions: roles.permissions,
          color: roles.color,
          priority: roles.priority,
        },
      })

    // Crear usuarios de prueba
    console.log("Creating test users...")

    const hashedPasswords = {
      admin: await bcrypt.hash("admin123", 12),
      pastor: await bcrypt.hash("password123", 12),
      member: await bcrypt.hash("member123", 12),
    }

    await db
      .insert(users)
      .values([
        {
          email: "admin@iglesia.com",
          password: hashedPasswords.admin,
          firstName: "Admin",
          lastName: "Sistema",
          phone: "+1234567890",
          status: "active",
          roleId: "admin",
          additionalPermissions: [],
        },
        {
          email: "pastor@iglesia.com",
          password: hashedPasswords.pastor,
          firstName: "Juan",
          lastName: "Pastor",
          phone: "+1234567891",
          status: "active",
          roleId: "pastor",
          additionalPermissions: [],
        },
        {
          email: "maria@iglesia.com",
          password: hashedPasswords.member,
          firstName: "María",
          lastName: "González",
          phone: "+1234567892",
          status: "active",
          roleId: "member",
          additionalPermissions: [],
        },
      ])
      .onDuplicateKeyUpdate({
        set: {
          firstName: users.firstName,
          lastName: users.lastName,
          phone: users.phone,
          status: users.status,
          roleId: users.roleId,
        },
      })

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
