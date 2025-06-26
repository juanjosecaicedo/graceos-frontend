import { z } from "zod"

// -----------------  Custom Roles System  -----------------
/**
 * Esquema Zod para la creación / edición de roles personalizados.
 */
export const customRoleSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, "Debe ser un color hexadecimal válido"),
  permissions: z.array(z.string()).min(1, "Debe seleccionar al menos un permiso"),
  isSystemRole: z.boolean().default(false),
  priority: z.number().min(1).max(10),
  canBeDeleted: z.boolean().default(true),
  maxUsers: z.number().optional(),
})

/**
 * Tipo TypeScript inferido para roles personalizados.
 */
export type CustomRoleFormData = z.infer<typeof customRoleSchema>

// -----------------  Users (Actualizado para roles dinámicos)  -----------------
/**
 * Esquema Zod para la creación / edición de usuarios del sistema.
 */
export const userSchema = z.object({
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  email: z.string().email("Debe ser un email válido"),
  phone: z.string().min(10, "El teléfono debe tener al menos 10 caracteres"),
  roleId: z.string().min(1, "Debe seleccionar un rol"),
  status: z.enum(["active", "inactive", "pending"]),
  additionalPermissions: z.array(z.string()).default([]),
  joinDate: z.string().min(1, "La fecha de ingreso es requerida"),
  address: z.string().min(5, "La dirección debe tener al menos 5 caracteres"),
  birthDate: z.string().min(1, "La fecha de nacimiento es requerida"),
  gender: z.enum(["masculino", "femenino", "otro"]),
  notes: z.string().optional(),
})

/**
 * Tipo TypeScript inferido para el formulario de usuarios.
 */
export type UserFormData = z.infer<typeof userSchema>

// -----------------  Members (Actualizado para usar usuarios)  -----------------
/**
 * Esquema Zod para la creación / edición de miembros.
 */
export const memberSchema = z.object({
  userId: z.string().min(1, "Debe seleccionar un usuario"),
  team: z.string().min(1, "El equipo es requerido"),
  ministry: z.string().optional(),
  baptized: z.enum(["true", "false"]),
  membershipDate: z.string().min(1, "La fecha de membresía es requerida"),
  spiritualLevel: z.enum(["new_believer", "growing", "mature", "leader"]),
  skills: z.string().optional(),
  availability: z.string().optional(),
  emergencyContact: z.string().optional(),
  notes: z.string().optional(),
})

/**
 * Tipo TypeScript inferido para el formulario de miembros.
 */
export type MemberFormData = z.infer<typeof memberSchema>

// -----------------  Teams  -----------------
/**
 * Esquema Zod para la creación / edición de equipos.
 */
export const teamSchema = z.object({
  teamName: z.string().min(2, "El nombre del equipo debe tener al menos 2 caracteres"),
  teamDescription: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  teamLeader: z.string().min(2, "El líder del equipo es requerido"),
  teamCategory: z.enum(["ministerio", "técnico", "servicio", "administrativo"]),
})

/**
 * Tipo TypeScript inferido para el formulario de equipos.
 */
export type TeamFormData = z.infer<typeof teamSchema>

// -----------------  News  -----------------
/**
 * Esquema Zod para la creación / edición de noticias.
 */
export const newsSchema = z.object({
  title: z.string().min(5, "El título debe tener al menos 5 caracteres"),
  content: z.string().min(20, "El contenido debe tener al menos 20 caracteres"),
  category: z.enum(["anuncio", "evento", "interno", "campaña", "testimonio"]),
  visibility: z.enum(["público", "privado", "líderes"]),
})

/**
 * Tipo TypeScript inferido para el formulario de noticias.
 */
export type NewsFormData = z.infer<typeof newsSchema>

// -----------------  Volunteering: Volunteer  -----------------
export const volunteerSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Debe ser un email válido"),
  phone: z.string().optional(),
  skills: z.string().min(1, "Las habilidades son requeridas"),
  availability: z.string().min(1, "La disponibilidad es requerida"),
  ministries: z.string().min(1, "Los ministerios de interés son requeridos"),
})

export type VolunteerFormData = z.infer<typeof volunteerSchema>

// -----------------  Volunteering: Opportunity  -----------------
export const volunteerOpportunitySchema = z.object({
  title: z.string().min(5, "El título debe tener al menos 5 caracteres"),
  description: z.string().min(20, "La descripción debe tener al menos 20 caracteres"),
  ministry: z.string().min(1, "El ministerio es requerido"),
  requiredSkills: z.string().optional(),
  timeCommitment: z.string().min(1, "El compromiso de tiempo es requerido"),
  startDate: z.string().min(1, "La fecha de inicio es requerida"),
  endDate: z.string().min(1, "La fecha de fin es requerida"),
  volunteersNeeded: z.number().min(1, "Debe necesitar al menos 1 voluntario"),
})

export type VolunteerOpportunityFormData = z.infer<typeof volunteerOpportunitySchema>

// -----------------  Resources  -----------------
/**
 * Esquema Zod para la creación / edición de recursos.
 */
export const resourceSchema = z.object({
  title: z.string().min(3, "El título debe tener al menos 3 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  type: z.enum(["document", "video", "audio", "image"]),
  category: z.string().min(1, "La categoría es requerida"),
  tags: z.string().optional(),
})

/**
 * Tipo TypeScript inferido para el formulario de recursos.
 */
export type ResourceFormData = z.infer<typeof resourceSchema>

// -----------------  Notifications  -----------------
/**
 * Esquema Zod para la creación / edición de notificaciones.
 */
export const notificationSchema = z.object({
  title: z.string().min(5, "El título debe tener al menos 5 caracteres"),
  message: z.string().min(10, "El mensaje debe tener al menos 10 caracteres"),
  type: z.enum(["general", "member", "event", "finance", "meeting", "urgent"]),
  priority: z.enum(["baja", "normal", "alta", "urgente"]),
  recipients: z.enum([
    "todos",
    "administradores",
    "pastores",
    "lideres",
    "miembros",
    "equipo-juvenil",
    "equipo-alabanza",
  ]),
  sendNow: z.boolean().default(true),
})

/**
 * Tipo TypeScript inferido para el formulario de notificaciones.
 */
export type NotificationFormData = z.infer<typeof notificationSchema>

// -----------------  Agenda Pastoral  -----------------
/**
 * Esquema Zod para la creación / edición de citas pastorales.
 */
export const pastoralAppointmentSchema = z.object({
  title: z.string().min(5, "El título debe tener al menos 5 caracteres"),
  type: z.enum(["counseling", "visit", "meeting", "prayer"]),
  member: z.string().min(2, "El nombre de la persona/grupo es requerido"),
  date: z.string().min(1, "La fecha es requerida"),
  time: z.string().min(1, "La hora es requerida"),
  location: z.string().min(2, "La ubicación es requerida"),
  priority: z.enum(["low", "medium", "high"]),
  notes: z.string().optional(),
})

/**
 * Tipo TypeScript inferido para el formulario de citas pastorales.
 */
export type PastoralAppointmentFormData = z.infer<typeof pastoralAppointmentSchema>

// -----------------  Seguimiento Espiritual  -----------------
/**
 * Esquema Zod para la creación / edición de seguimiento espiritual.
 */
export const spiritualTrackingSchema = z.object({
  memberName: z.string().min(2, "El nombre del miembro es requerido"),
  level: z.enum(["new_believer", "growing", "mature", "leader"]),
  baptized: z.enum(["true", "false"]),
  lastCounseling: z.string().optional(),
  progress: z.number().min(0).max(100),
  prayerRequests: z.string().optional(),
  spiritualGifts: z.string().optional(),
  ministryInvolvement: z.string().optional(),
  growthAreas: z.string().optional(),
  notes: z.string().optional(),
})

/**
 * Tipo TypeScript inferido para el formulario de seguimiento espiritual.
 */
export type SpiritualTrackingFormData = z.infer<typeof spiritualTrackingSchema>

// -----------------  Roles (Mantenido para compatibilidad)  -----------------
/**
 * Esquema Zod para roles.
 */
export const roleSchema = z.object({
  name: z.string().min(2, "El nombre del rol debe tener al menos 2 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  permissions: z.array(z.string()).min(1, "Debe seleccionar al menos un permiso"),
})

/**
 * Tipo TypeScript inferido para el formulario de roles.
 */
export type RoleFormData = z.infer<typeof roleSchema>

// -----------------  Profile: Personal Information  -----------------
/**
 * Esquema Zod para la edición de la información personal del usuario.
 */
export const profileSchema = z.object({
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  email: z.string().email("Debe ser un email válido"),
  phone: z.string().optional(),
  address: z.string().optional(),
  bio: z.string().optional(),
  ministry: z.string().optional(),
  joinDate: z.string().optional(),
})

/**
 * Tipo TypeScript inferido para el formulario de información personal.
 */
export type ProfileFormData = z.infer<typeof profileSchema>

// -----------------  Profile: Change Password  -----------------
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "La contraseña actual es requerida"),
    newPassword: z.string().min(8, "La nueva contraseña debe tener al menos 8 caracteres"),
    confirmPassword: z.string().min(1, "Confirma la nueva contraseña"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  })

/**
 * Tipo TypeScript inferido para el formulario de cambio de contraseña.
 */
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>

// -----------------  Configuración de Iglesia  -----------------
/**
 * Esquema Zod para la configuración de la iglesia.
 */
export const churchSettingsSchema = z.object({
  name: z.string().min(2, "El nombre de la iglesia debe tener al menos 2 caracteres"),
  address: z.string().min(5, "La dirección debe tener al menos 5 caracteres"),
  phone: z.string().min(10, "El teléfono debe tener al menos 10 caracteres"),
  email: z.string().email("Debe ser un email válido"),
  website: z.string().url("Debe ser una URL válida").optional().or(z.literal("")),
  pastor: z.string().min(2, "El nombre del pastor es requerido"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  timezone: z.string().min(1, "La zona horaria es requerida"),
  language: z.string().min(1, "El idioma es requerido"),
})

/**
 * Tipo TypeScript inferido para el formulario de configuración de la iglesia.
 */
export type ChurchSettingsFormData = z.infer<typeof churchSettingsSchema>

// -----------------  Auth: Registro de Usuario  -----------------
export const registerSchema = z
  .object({
    firstName: z.string().min(2, { message: "El nombre debe tener al menos 2 caracteres." }),
    lastName: z.string().min(2, { message: "El apellido debe tener al menos 2 caracteres." }),
    email: z.string().email({ message: "Correo electrónico inválido." }),
    password: z.string().min(8, { message: "La contraseña debe tener al menos 8 caracteres." }),
    confirmPassword: z.string().min(8, { message: "Confirma tu contraseña." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  })

export type RegisterFormData = z.infer<typeof registerSchema>

// -----------------  Events: Evento  -----------------
export const eventSchema = z.object({
  title: z.string().min(3, { message: "El título debe tener al menos 3 caracteres." }),
  description: z.string().min(10, { message: "La descripción debe tener al menos 10 caracteres." }),
  category: z.enum(["culto", "reunión", "retiro", "conferencia", "taller"], {
    required_error: "Selecciona una categoría.",
  }),
  date: z.string().refine((d) => !Number.isNaN(Date.parse(d)), {
    message: "Fecha inválida.",
  }),
  time: z.string().min(1, { message: "La hora es requerida." }),
  location: z.string().min(2, { message: "La ubicación es requerida." }),
  maxAttendees: z.number().int().positive().optional(),
})

export type EventFormData = z.infer<typeof eventSchema>

// -----------------  Attendance: Asistencia  -----------------
export const attendanceSchema = z.object({
  eventId: z.string().min(1, { message: "Selecciona un evento." }),
  date: z.string().refine((d) => !Number.isNaN(Date.parse(d)), {
    message: "Fecha inválida.",
  }),
  attendees: z.array(z.string()).min(1, { message: "Selecciona al menos un asistente." }),
})

export type AttendanceFormData = z.infer<typeof attendanceSchema>

// -----------------  Inventory: Inventario  -----------------
export const inventorySchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  category: z.enum(["mobiliario", "equipos_sonido", "instrumentos", "tecnologia", "vehiculos", "otros"]),
  subcategory: z.string().optional(),
  condition: z.enum(["nuevo", "bueno", "regular", "malo", "fuera_servicio"]),
  location: z.enum(["santuario", "oficina", "salon_principal", "salon_jovenes", "cocina", "almacen", "exterior"]),
  acquisitionValue: z.number().min(0, "El valor debe ser mayor a 0"),
  acquisitionDate: z.string().min(1, "La fecha de adquisición es requerida"),
  responsible: z.string().min(2, "El responsable es requerido"),
  notes: z.string().optional(),
})

export type InventoryFormData = z.infer<typeof inventorySchema>

// -----------------  Churches: Iglesias Hijas  -----------------
export const churchSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  type: z.enum(["iglesia_hija", "celula"]),
  address: z.string().min(5, "La dirección debe tener al menos 5 caracteres"),
  city: z.string().min(2, "La ciudad es requerida"),
  state: z.string().min(2, "El estado/provincia es requerido"),
  phone: z.string().min(10, "El teléfono debe tener al menos 10 caracteres"),
  email: z.string().email("Debe ser un email válido").optional().or(z.literal("")),
  foundationDate: z.string().min(1, "La fecha de fundación es requerida"),
  status: z.enum(["activa", "inactiva", "en_desarrollo"]),
  memberCount: z.number().min(0, "El número de miembros debe ser mayor o igual a 0"),
  meetingDay: z.enum(["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"]),
  meetingTime: z.string().min(1, "La hora de reunión es requerida"),
  responsibleId: z.string().min(1, "Debe seleccionar un responsable"),
  assistantId: z.string().optional(),
  notes: z.string().optional(),
})

export type ChurchFormData = z.infer<typeof churchSchema>

// -----------------  Church Responsibles: Responsables de Iglesias  -----------------
export const churchResponsibleSchema = z.object({
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  email: z.string().email("Debe ser un email válido"),
  phone: z.string().min(10, "El teléfono debe tener al menos 10 caracteres"),
  address: z.string().min(5, "La dirección debe tener al menos 5 caracteres"),
  birthDate: z.string().min(1, "La fecha de nacimiento es requerida"),
  gender: z.enum(["masculino", "femenino", "otro"]),
  maritalStatus: z.enum(["soltero", "casado", "divorciado", "viudo"]),
  position: z.enum(["pastor", "lider", "asistente", "coordinador"]),
  ordainedDate: z.string().optional(),
  experience: z.string().optional(),
  education: z.string().optional(),
  skills: z.string().optional(),
  emergencyContact: z.string().optional(),
  status: z.enum(["activo", "inactivo", "licencia"]),
  notes: z.string().optional(),
})

export type ChurchResponsibleFormData = z.infer<typeof churchResponsibleSchema>

// -----------------  QR Codes: Códigos QR  -----------------
export const qrCodeSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  description: z.string().optional(),
  content: z.string().min(1, "El contenido es requerido"),
  type: z.enum(["url", "text", "email", "phone", "wifi", "vcard", "event"]),

  // Configuración básica
  size: z.number().min(100).max(2000).default(300),
  errorCorrectionLevel: z.enum(["L", "M", "Q", "H"]).default("M"),

  // Colores
  foregroundColor: z
    .string()
    .regex(/^#[0-9A-F]{6}$/i, "Debe ser un color hexadecimal válido")
    .default("#000000"),
  backgroundColor: z
    .string()
    .regex(/^#[0-9A-F]{6}$/i, "Debe ser un color hexadecimal válido")
    .default("#FFFFFF"),

  // Logo
  hasLogo: z.boolean().default(false),
  logoUrl: z.string().url("Debe ser una URL válida").optional().or(z.literal("")),
  logoSize: z.number().min(10).max(100).default(60),

  // Estilo
  dotStyle: z.enum(["square", "rounded", "dots", "classy"]).default("square"),
  cornerStyle: z.enum(["square", "rounded", "extra-rounded"]).default("square"),

  // Marco
  hasFrame: z.boolean().default(false),
  frameStyle: z.enum(["none", "simple", "banner", "bottom-frame"]).default("none"),
  frameText: z.string().max(100).optional(),
  frameColor: z
    .string()
    .regex(/^#[0-9A-F]{6}$/i, "Debe ser un color hexadecimal válido")
    .default("#000000"),

  // Gradiente
  hasGradient: z.boolean().default(false),
  gradientType: z.enum(["linear", "radial"]).default("linear"),
  gradientDirection: z.enum(["to-right", "to-bottom", "diagonal"]).default("to-right"),
  gradientStartColor: z
    .string()
    .regex(/^#[0-9A-F]{6}$/i, "Debe ser un color hexadecimal válido")
    .optional(),
  gradientEndColor: z
    .string()
    .regex(/^#[0-9A-F]{6}$/i, "Debe ser un color hexadecimal válido")
    .optional(),

  // Metadatos
  category: z.enum(["general", "event", "contact", "marketing", "inventory"]).default("general"),
  tags: z.array(z.string()).default([]),

  // Control
  isActive: z.boolean().default(true),
  expiresAt: z.string().optional(),
})

export type QRCodeFormData = z.infer<typeof qrCodeSchema>

// Esquemas específicos para diferentes tipos de QR
export const urlQRSchema = z.object({
  url: z.string().url("Debe ser una URL válida"),
})

export const emailQRSchema = z.object({
  email: z.string().email("Debe ser un email válido"),
  subject: z.string().optional(),
  body: z.string().optional(),
})

export const phoneQRSchema = z.object({
  phone: z.string().min(10, "El teléfono debe tener al menos 10 caracteres"),
})

export const wifiQRSchema = z.object({
  ssid: z.string().min(1, "El nombre de la red es requerido"),
  password: z.string().optional(),
  security: z.enum(["WPA", "WEP", "nopass"]).default("WPA"),
  hidden: z.boolean().default(false),
})

export const vCardQRSchema = z.object({
  firstName: z.string().min(1, "El nombre es requerido"),
  lastName: z.string().min(1, "El apellido es requerido"),
  organization: z.string().optional(),
  title: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Debe ser un email válido").optional().or(z.literal("")),
  website: z.string().url("Debe ser una URL válida").optional().or(z.literal("")),
  address: z.string().optional(),
})

export const eventQRSchema = z.object({
  title: z.string().min(1, "El título es requerido"),
  description: z.string().optional(),
  location: z.string().optional(),
  startDate: z.string().min(1, "La fecha de inicio es requerida"),
  endDate: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
})

export type URLQRFormData = z.infer<typeof urlQRSchema>
export type EmailQRFormData = z.infer<typeof emailQRSchema>
export type PhoneQRFormData = z.infer<typeof phoneQRSchema>
export type WiFiQRFormData = z.infer<typeof wifiQRSchema>
export type VCardQRFormData = z.infer<typeof vCardQRSchema>
export type EventQRFormData = z.infer<typeof eventQRSchema>
