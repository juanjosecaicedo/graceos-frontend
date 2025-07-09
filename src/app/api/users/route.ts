import {type NextRequest, NextResponse} from "next/server"
import {validateRequest} from "@/lib/api-utils"
import {userSchema, usersQuerySchema} from "@/lib/validations"
import bcrypt from "bcryptjs"
import {sql} from "drizzle-orm"
import {UserService as service} from "@/services/userService"

/**
 * @swagger
 * /api/users:
 *   get:
 *     tags:
 *       - Users
 *     summary: Listar usuarios
 *     description: Obtiene una lista paginada de usuarios con filtros opcionales
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Elementos por página
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Buscar por nombre o email
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, pending]
 *         description: Filtrar por estado
 *       - in: query
 *         name: roleId
 *         schema:
 *           type: integer
 *         description: Filtrar por rol
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [firstName, lastName, email, createdAt]
 *           default: createdAt
 *         description: Campo para ordenar
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Orden de clasificación
 *     responses:
 *       200:
 *         description: Lista de usuarios obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UsersListResponse'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Sin permisos suficientes
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     tags:
 *       - Users
 *     summary: Crear usuario
 *     description: Crea un nuevo usuario en el sistema
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserRequest'
 *           example:
 *             email: "nuevo@iglesia.com"
 *             password: "password123"
 *             firstName: "Juan"
 *             lastName: "Pérez"
 *             phone: "+1234567890"
 *             roleId: 1
 *             status: "active"
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserResponse'
 *       400:
 *         description: Datos de entrada inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Sin permisos suficientes
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: El email ya existe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/*export async function GET(request: NextRequest) {
  try {
    const validation = await validateRequest(request, {
      permissions: ["users.read"],
    })

    if (!validation.success) {
      return validation.response
    }

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Math.min(Number.parseInt(searchParams.get("limit") || "10"), 100)
    const search = searchParams.get("search")
    const status = searchParams.get("status")
    const roleId = searchParams.get("roleId")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    const offset = (page - 1) * limit

    // Build where conditions
    const conditions = []
    if (search) {
      conditions.push(
        or(like(users.firstName, `%${search}%`), like(users.lastName, `%${search}%`), like(users.email, `%${search}%`)),
      )
    }
    if (status) {
      conditions.push(eq(users.status, status as any))
    }
    if (roleId) {
      conditions.push(eq(users.roleId, Number.parseInt(roleId)))
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    // Get users with role information
    const usersList = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        status: users.status,
        roleId: users.roleId,
        roleName: roles.name,
        roleColor: roles.color,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .leftJoin(roles, eq(users.roleId, roles.id))
      .where(whereClause)
      .orderBy(
        sortOrder === "desc" ? desc(users[sortBy as keyof typeof users]) : asc(users[sortBy as keyof typeof users]),
      )
      .limit(limit)
      .offset(offset)

    // Get total count
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(users).where(whereClause)

    return NextResponse.json({
      data: usersList,
      meta: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    })
  } catch (error) {
    console.error("Get users error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const validation = await validateRequest(request, {
      permissions: ["users.write"],
    })

    if (!validation.success) {
      return validation.response
    }

    const body = await request.json()
    const { email, password, firstName, lastName, phone, roleId, status = "active" } = body

    // Validate required fields
    if (!email || !password || !firstName || !lastName || !roleId) {
      return NextResponse.json({ error: "Campos requeridos faltantes" }, { status: 400 })
    }

    // Check if email already exists
    const [existingUser] = await db.select().from(users).where(eq(users.email, email)).limit(1)

    if (existingUser) {
      return NextResponse.json({ error: "El email ya está en uso" }, { status: 409 })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const [newUser] = await db
      .insert(users)
      .values({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        phone,
        roleId,
        status,
      })
      .returning()

    // Get user with role information
    const [userWithRole] = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        status: users.status,
        roleId: users.roleId,
        roleName: roles.name,
        roleColor: roles.color,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .leftJoin(roles, eq(users.roleId, roles.id))
      .where(eq(users.id, newUser.id))
      .limit(1)

    return NextResponse.json(userWithRole, { status: 201 })
  } catch (error) {
    console.error("Create user error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}*/

export async function POST(request: NextRequest) {
  const body = await request.json();

  const result = userSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({
      error: result.error.format(),
      status: 400
    });
  }

  const user = await service.store(result.data)
  return NextResponse.json({
    data: user,
    status: 201
  });
}

export async function GET(request: NextRequest) {
  const {searchParams} = new URL(request.url)

  const query = Object.fromEntries(searchParams.entries())

  const result = usersQuerySchema.safeParse(query);
  if (!result.success) {
    return NextResponse.json({
      error: result.error.format(),
      status: 400
    });
  }

  const {page, perPage, search, status} = result.data

  const users = await service.index(page, perPage, {search, status})
  return NextResponse.json(users);
}
