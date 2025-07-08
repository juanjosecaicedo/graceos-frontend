import { db } from "@/drizzle/db"
import { users, roles } from "@/drizzle/schema"
import bcrypt from "bcryptjs"
// --- INICIO DEL CAMBIO ---
// Importa 'inArray' para poder buscar por una lista de valores en la consulta SELECT
import { inArray } from "drizzle-orm"
// --- FIN DEL CAMBIO ---

async function seed() {
  try {
    console.log("🌱 Starting database seed...")

    // Limpiar tablas existentes
    // Es mejor eliminar usuarios primero por la clave foránea (user.roleId -> roles.id)
    console.log("Cleaning existing data...")
    await db.delete(users)
    await db.delete(roles)

    // --- INICIO DEL CAMBIO ---
    // 1. Inserta los roles sin .returning()
    console.log("Creating roles...")
    const roleValues = [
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
    ]
    await db.insert(roles).values(roleValues)

    // 2. Ahora, busca los roles que acabas de crear para obtener sus IDs
    console.log("Fetching created roles to get their IDs...")
    const createdRoles = await db
      .select()
      .from(roles)
      .where(inArray(roles.name, ["Administrador", "Pastor", "Miembro"]))

    // 3. Asigna los roles a variables para usarlos después. Usamos .find() para seguridad.
    const adminRole = createdRoles.find((r) => r.name === "Administrador")
    const pastorRole = createdRoles.find((r) => r.name === "Pastor")
    const memberRole = createdRoles.find((r) => r.name === "Miembro")

    // Es una buena práctica verificar que los roles se encontraron
    if (!adminRole || !pastorRole || !memberRole) {
      throw new Error("Failed to create or find one or more roles.")
    }
    // --- FIN DEL CAMBIO ---

    console.log("Roles created successfully!")

    // Crear usuarios
    console.log("Creating users...")
    const hashedPassword = await bcrypt.hash("admin123", 10)
    const hashedPasswordPastor = await bcrypt.hash("password123", 10)
    const hashedPasswordMember = await bcrypt.hash("member123", 10)

    // --- INICIO DEL CAMBIO ---
    // Aquí también eliminamos .returning() porque no es compatible con MySQL.
    // La operación de inserción en MySQL devuelve un objeto con 'affectedRows', etc.
    const insertUsersResult = await db.insert(users).values([
      {
        email: "admin@iglesia.com",
        password: hashedPassword,
        firstName: "Admin",
        lastName: "Sistema",
        phone: "+1234567890",
        status: "active",
        roleId: adminRole.id, // Usamos el ID que obtuvimos en el paso anterior
      },
      {
        email: "pastor@iglesia.com",
        password: hashedPasswordPastor,
        firstName: "Juan",
        lastName: "Pérez",
        phone: "+1234567891",
        status: "active",
        roleId: pastorRole.id, // Usamos el ID que obtuvimos
      },
      {
        email: "maria@iglesia.com",
        password: hashedPasswordMember,
        firstName: "María",
        lastName: "González",
        phone: "+1234567892",
        status: "active",
        roleId: memberRole.id, // Usamos el ID que obtuvimos
      },
    ])
    // --- FIN DEL CAMBIO ---

    console.log(`Users created: ${insertUsersResult.values()}`)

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