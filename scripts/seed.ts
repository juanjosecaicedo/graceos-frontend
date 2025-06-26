import { db } from "../lib/db/connection"
import { users, roles, members, events, finances, teams, volunteerOpportunities } from "../lib/db/schema"
import bcrypt from "bcryptjs"

async function seed() {
  console.log("🌱 Starting database seed...")

  try {
    // Create system roles
    console.log("Creating roles...")
    const [adminRole] = await db
      .insert(roles)
      .values([
        {
          name: "Administrador",
          description: "Acceso completo al sistema",
          permissions: ["*"],
          color: "#DC2626",
          isSystem: true,
        },
        {
          name: "Pastor",
          description: "Permisos pastorales y administrativos",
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
            "teams.read",
            "teams.write",
            "attendance.read",
            "attendance.write",
            "volunteering.read",
            "volunteering.write",
            "reports.read",
          ],
          color: "#7C3AED",
          isSystem: true,
        },
        {
          name: "Líder de Alabanza",
          description: "Gestión de eventos y equipos de alabanza",
          permissions: [
            "dashboard.read",
            "events.read",
            "events.write",
            "teams.read",
            "teams.write",
            "members.read",
            "attendance.read",
            "attendance.write",
          ],
          color: "#059669",
          isSystem: true,
        },
        {
          name: "Tesorero",
          description: "Gestión financiera de la iglesia",
          permissions: [
            "dashboard.read",
            "finances.read",
            "finances.write",
            "events.read",
            "members.read",
            "reports.read",
          ],
          color: "#D97706",
          isSystem: true,
        },
        {
          name: "Miembro",
          description: "Acceso básico para miembros",
          permissions: ["dashboard.read", "events.read", "news.read", "profile.read", "profile.write"],
          color: "#3B82F6",
          isSystem: true,
        },
      ])
      .returning()

    // Create users
    console.log("Creating users...")
    const hashedPassword = await bcrypt.hash("admin123", 10)
    const hashedPasswordPastor = await bcrypt.hash("password123", 10)
    const hashedPasswordMember = await bcrypt.hash("member123", 10)

    const [adminUser, pastorUser, memberUser] = await db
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
          roleId: adminRole.id + 1, // Pastor role
        },
        {
          email: "maria@iglesia.com",
          password: hashedPasswordMember,
          firstName: "María",
          lastName: "González",
          phone: "+1234567892",
          status: "active",
          roleId: adminRole.id + 4, // Member role
        },
      ])
      .returning()

    // Create members
    console.log("Creating members...")
    await db.insert(members).values([
      {
        userId: pastorUser.id,
        membershipNumber: "M001",
        dateJoined: new Date("2020-01-15"),
        baptismDate: new Date("2020-02-20"),
        maritalStatus: "married",
        occupation: "Pastor",
        address: "123 Church Street, City",
        emergencyContact: "Ana Pérez",
        emergencyPhone: "+1234567893",
        ministry: "Pastoral",
        skills: ["Predicación", "Consejería", "Liderazgo"],
      },
      {
        userId: memberUser.id,
        membershipNumber: "M002",
        dateJoined: new Date("2021-03-10"),
        baptismDate: new Date("2021-04-15"),
        maritalStatus: "single",
        occupation: "Enfermera",
        address: "456 Main Street, City",
        emergencyContact: "Carlos González",
        emergencyPhone: "+1234567894",
        ministry: "Alabanza",
        skills: ["Canto", "Piano", "Dirección coral"],
      },
    ])

    // Create events
    console.log("Creating events...")
    const now = new Date()
    await db.insert(events).values([
      {
        title: "Culto Dominical",
        description: "Servicio dominical de adoración",
        startDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // Next Sunday
        endDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000), // 2 hours later
        location: "Santuario Principal",
        type: "service",
        capacity: 200,
        organizerId: pastorUser.id,
        status: "published",
      },
      {
        title: "Estudio Bíblico",
        description: "Estudio bíblico semanal",
        startDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // Wednesday
        endDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000), // 1.5 hours later
        location: "Salón de Conferencias",
        type: "meeting",
        capacity: 50,
        organizerId: pastorUser.id,
        status: "published",
      },
    ])

    // Create teams
    console.log("Creating teams...")
    await db.insert(teams).values([
      {
        name: "Equipo de Alabanza",
        description: "Ministerio de música y adoración",
        leaderId: memberUser.id,
        department: "Música",
        meetingSchedule: "Sábados 6:00 PM",
      },
      {
        name: "Equipo de Ujieres",
        description: "Servicio de recepción y orden",
        leaderId: pastorUser.id,
        department: "Servicio",
        meetingSchedule: "Domingos 8:00 AM",
      },
    ])

    // Create volunteer opportunities
    console.log("Creating volunteer opportunities...")
    await db.insert(volunteerOpportunities).values([
      {
        title: "Maestro de Escuela Dominical",
        description: "Enseñar a niños de 6-12 años los domingos",
        requirements: "Experiencia con niños, conocimiento bíblico básico",
        timeCommitment: "2 horas los domingos",
        maxVolunteers: 5,
        coordinatorId: pastorUser.id,
        status: "active",
      },
      {
        title: "Músico de Alabanza",
        description: "Tocar instrumentos durante los servicios",
        requirements: "Saber tocar piano, guitarra o batería",
        timeCommitment: "3 horas semanales (ensayo + servicio)",
        maxVolunteers: 8,
        coordinatorId: memberUser.id,
        status: "active",
      },
    ])

    // Create sample finances
    console.log("Creating financial records...")
    await db.insert(finances).values([
      {
        type: "income",
        category: "Diezmos",
        amount: "2500.00",
        description: "Diezmos del mes de enero",
        date: new Date("2024-01-31"),
        paymentMethod: "transfer",
        recordedBy: adminUser.id,
      },
      {
        type: "income",
        category: "Ofrendas",
        amount: "800.00",
        description: "Ofrendas especiales",
        date: new Date("2024-01-31"),
        paymentMethod: "cash",
        recordedBy: adminUser.id,
      },
      {
        type: "expense",
        category: "Servicios",
        amount: "350.00",
        description: "Factura de electricidad",
        date: new Date("2024-01-15"),
        paymentMethod: "transfer",
        recordedBy: adminUser.id,
      },
    ])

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

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
