import {number, z} from "zod"

export const baseQuerySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  perPage: z.coerce.number().min(1).max(100).default(10),
  orderDirection: z.enum(["asc", "desc"]).optional(),
})

export const COLOR = z.string().regex(/^#[0-9A-F]{6}$/i, "Debe ser un color hexadecimal válido").default("#3B82F6")

/* -------------------------------------------------------------------------- */
/*                             ROLES PERSONALIZADOS                           */
/* -------------------------------------------------------------------------- */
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
export type CustomRoleFormData = z.infer<typeof customRoleSchema>

/* -------------------------------------------------------------------------- */
/*                                   USUARIOS                                 */
/* -------------------------------------------------------------------------- */
export const userSchema = z.object({
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  phone: z.string().optional(),
  avatar: z.string().optional(),
  color: COLOR,
  roleId: z.string().min(1, "Debe seleccionar un rol"),
  status: z.enum(["activo", "inactivo", "pendiente"]).default("pendiente"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  requestNewPassword: z.boolean().default(false),
  isGlobal: z.boolean().default(false),
  notes: z.string().optional(),
})

export const userPasswordSchema = z.object({
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"]
})

export type UserFormData = z.infer<typeof userSchema>

export const updateUserSchema = userSchema.partial()
export type UpdateUserFormData = z.infer<typeof updateUserSchema>

export const usersQuerySchema = z.object({
  search: z.string().optional(),
  roleId: z.number().optional(),
  status: z.enum(["activo", "inactivo", "pendiente"]).optional(),
  orderBy: z.enum(["firstName", "lastName", "email", "phone", "role", "status"]).optional(),
  orderDirection: z.enum(["asc", "desc"]).optional(),
  page: z.coerce.number().min(1).default(1),
  perPage: z.coerce.number().min(1).max(100).default(10),
})
export type UsersQueryFormData = z.infer<typeof usersQuerySchema>

/* -------------------------------------------------------------------------- */
/*                                   MIEMBROS                                 */
/* -------------------------------------------------------------------------- */
export const memberSchema = z.object({
  // Información personal
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  documentType: z.enum(["cedula", "pasaporte", "cedula_extranjeria", "tarjeta_identidad", "otro"]).optional(),
  documentNumber: z.string().optional(),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  birthDate: z.string().optional(),
  gender: z.enum(["masculino", "femenino", "otro"]).optional(),
  maritalStatus: z.enum(["soltero", "casado", "divorciado", "viudo"]).optional(),
  color: COLOR,

  // Información ministerial
  membershipDate: z.string().optional(),
  baptized: z.boolean().default(false),
  baptismDate: z.string().optional(),
  spiritualLevel: z.enum(["new_believer", "growing", "mature", "leader"]),
  isPastor: z.boolean().default(false),

  // Información laboral/empleado
  isEmployee: z.boolean().default(false),
  employeeId: z.string().optional(),
  position: z.string().optional(),
  department: z.string().optional(),
  hireDate: z.string().optional(),
  salary: z.string().optional(),
  employmentStatus: z.enum(["activo", "inactivo", "terminado", "en_licencia"]).optional(),

  // Habilidades y disponibilidad
  skills: z.string().optional(),
  availability: z.string().optional(),
  emergencyContact: z.string().min(1, "El contacto de emergencia es requerido"),
  // Estado y notas
  status: z.enum(["activo", "inactivo", "transferido"]).default("activo"),
  churchId: z.number().optional().nullable(),
  notes: z.string().optional(),
})

export const memberPasswordSchema = z.object({
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
  confirmPassword: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
})

export type MemberPasswordFormData = z.infer<typeof memberPasswordSchema>

export type MemberFormData = z.infer<typeof memberSchema>
export const updateMemberSchema = memberSchema.partial()
export type UpdateMemberFormData = z.infer<typeof updateMemberSchema>

// Esquema para agregar miembro a equipo
export const memberTeamSchema = z.object({
  memberId: z.number().min(1, "Debe seleccionar un miembro"),
  teamId: z.number().min(1, "Debe seleccionar un equipo"),
  role: z.string().min(1, "El rol es requerido"),
  joinDate: z.string().min(1, "La fecha de ingreso es requerida"),
  notes: z.string().optional(),
})
export type MemberTeamFormData = z.infer<typeof memberTeamSchema>

// Esquema para ministerios del miembro
export const memberMinistrySchema = z.object({
  memberId: z.number().min(1, "Debe seleccionar un miembro"),
  ministryName: z.string().min(2, "El nombre del ministerio es requerido"),
  role: z.string().optional(),
  startDate: z.string().min(1, "La fecha de inicio es requerida"),
  notes: z.string().optional(),
})
export type MemberMinistryFormData = z.infer<typeof memberMinistrySchema>

/* -------------------------------------------------------------------------- */
/*                                   EQUIPOS                                  */
/* -------------------------------------------------------------------------- */
export const teamSchema = z.object({
  name: z.string().min(2, "El nombre del equipo debe tener al menos 2 caracteres"),
  color: COLOR,
  churchId: z.number().optional(),
  apkDownloadUrl: z.string().url("Debe ser una URL válida").optional().or(z.literal("")),
})
export type TeamFormData = z.infer<typeof teamSchema>

export const updateTeamSchema = teamSchema.partial()
export type UpdateTeamFormData = z.infer<typeof updateTeamSchema>

/* -------------------------------------------------------------------------- */
/*                          CÓDIGOS QR Y SUB-ESQUEMAS                         */
/* -------------------------------------------------------------------------- */
export const qrCodeSchema = z.object({
  name: z.string().min(2, "El nombre del código QR debe tener al menos 2 caracteres"),
  content: z.string().optional(),
  qrCode: z.string().optional(),
  settings: z.unknown().optional(),
  type: z.string().max(100, "Máximo 100 caracteres").nonempty("El tipo es obligatorio"),
})

export const qrQuerySchema = baseQuerySchema.extend({
  name: z.string().optional(),
})

export type QRCodeFormData = z.infer<typeof qrCodeSchema>
export const updateQrCodeSchema = qrCodeSchema.partial()
export type UpdateQRCodeInput = z.infer<typeof updateQrCodeSchema>

/* -------------------------------------------------------------------------- */
/*                                    NEWS                                    */
/* -------------------------------------------------------------------------- */
export const newsSchema = z.object({
  title: z.string().min(5, "El título debe tener al menos 5 caracteres"),
  content: z.string().min(20, "El contenido debe tener al menos 20 caracteres"),
  category: z.enum(["anuncio", "evento", "interno", "campaña", "testimonio"]),
  date: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  visibility: z.enum(["publico", "privado", "solo_lideres"]),
})

export const newsQuerySchema = baseQuerySchema.extend({
  category: z.string().optional(),
})

export type NewsFormData = z.infer<typeof newsSchema>

/* -------------------------------------------------------------------------- */
/*                               VOLUNTARIADO                                 */
/* -------------------------------------------------------------------------- */
export const volunteerSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Debe ser un email válido"),
  phone: z.string().optional(),
  skills: z.string().min(1, "Las habilidades son requeridas"),
  availability: z.string().min(1, "La disponibilidad es requerida"),
  ministries: z.string().min(1, "Los ministerios de interés son requeridos"),
})
export type VolunteerFormData = z.infer<typeof volunteerSchema>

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

/* -------------------------------------------------------------------------- */
/*                                  RECURSOS                                  */
/* -------------------------------------------------------------------------- */
export const resourceSchema = z.object({
  title: z.string().min(3, "El título debe tener al menos 3 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  type: z.enum(["document", "video", "audio", "image"]),
  category: z.string().min(1, "La categoría es requerida"),
  tags: z.string().optional(),
  allowedChurchIds: z.array(z.number()),
  allChurches: z.boolean(),
  fileUrl: z.string().url().optional().or(z.literal("")),
})


export const resourceQuerySchema = baseQuerySchema.extend({
  type: z.enum(["document", "video", "audio", "image"]).optional(),
  category: z.string().optional(),
})

export type ResourceFormData = z.infer<typeof resourceSchema>
export type ResourceQuery = z.infer<typeof resourceQuerySchema>

/* -------------------------------------------------------------------------- */
/*                               NOTIFICACIONES                               */
/* -------------------------------------------------------------------------- */
export const notificationSchema = z.object({
  title: z.string().min(5, "El título debe tener al menos 5 caracteres"),
  message: z.string().min(10, "El mensaje debe tener al menos 10 caracteres"),
  type: z.enum(["general", "member", "event", "finance", "meeting"]),
  priority: z.enum(["baja", "normal", "alta", "urgente"]),
  recipients: z.string().min(1, "Debe seleccionar destinatarios"),
  sendNow: z.boolean().optional(),
})
export type NotificationFormData = z.infer<typeof notificationSchema>

/* -------------------------------------------------------------------------- */
/*                              AGENDA PASTORAL                               */
/* -------------------------------------------------------------------------- */
export const pastoralAppointmentSchema = z.object({
  title: z.string().min(5, "El título debe tener al menos 5 caracteres"),
  type: z.enum(["consejeria", "visita", "reunion", "oracion"]),
  person: z.string().min(2, "El nombre de la persona/grupo es requerido"),
  date: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  time: z.string().min(1, "La hora es requerida"),
  location: z.string().min(2, "La ubicación es requerida"),
  priority: z.enum(["baja", "media", "alta"]),
  notes: z.string().optional(),
  status: z.enum(["programada", "completada", "cancelada"]).optional(),
  isRecurring: z.boolean().optional(),
  sendReminder: z.boolean().optional(),
  pastorId: z.number().min(1, "Debe seleccionar un pastor").optional(),
  privacy: z.enum(["publica", "privada"]).optional(),
  color: z.string().optional(),
})

export const pastoralAgendaQuerySchema = baseQuerySchema.extend({
  search: z.string().optional(),
  type: z.enum(["consejeria", "visita", "reunion", "oracion"]).optional(),
  status: z.enum(["programada", "completada", "cancelada"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  date: z.string().optional(),
})

export type PastoralAppointmentFormData = z.infer<typeof pastoralAppointmentSchema>
export type PastoralAgendaQuery = z.infer<typeof pastoralAgendaQuerySchema>

/* -------------------------------------------------------------------------- */
/*                             SEGUIMIENTO ESPIRITUAL                          */
/* -------------------------------------------------------------------------- */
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
export type SpiritualTrackingFormData = z.infer<typeof spiritualTrackingSchema>

/* -------------------------------------------------------------------------- */
/*                        CONFIGURACIÓN – PERFIL y AUTH                       */
/* -------------------------------------------------------------------------- */
export const profileSchema = z.object({
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  phone: z.string().optional(),
  color: COLOR,
})
export type ProfileFormData = z.infer<typeof profileSchema>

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
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
})
export type LoginInput = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  phone: z.string().optional(),
})
export type RegisterInput = z.infer<typeof registerSchema>

/* -------------------------------------------------------------------------- */
/*                                   EVENTOS                                  */
/* -------------------------------------------------------------------------- */
export const eventSchema = z.object({
  title: z.string().min(3, {message: "El título debe tener al menos 3 caracteres."}),
  description: z.string().min(10, {message: "La descripción debe tener al menos 10 caracteres."}),
  category: z.enum(["culto", "reunión", "retiro", "conferencia","evento_especial", "taller", "otro"], {
    required_error: "Selecciona una categoría.",
  }),
  start: z.string().refine((d) => !Number.isNaN(Date.parse(d)), {message: "Fecha inválida."}),
  end: z.string().refine((d) => !Number.isNaN(Date.parse(d)), {message: "Fecha inválida."}),
  location: z.string().min(2, {message: "La ubicación es requerida."}),
  status: z.enum(["programado", "cancelado", "completado"]),
  churchId: z.number().optional(),
  expectedAttendees: z.number().optional(),
})

export const eventQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["title", "date"]).optional(),
  title: z.string().optional(),
  date: z.string().optional(),
})

export type EventFormData = z.infer<typeof eventSchema>
export type EventQuery = z.infer<typeof eventQuerySchema>


/* -------------------------------------------------------------------------- */
/*                                  ASISTENCIA                                */
/* -------------------------------------------------------------------------- */
export const attendanceSchema = z.object({
  eventId: z.string().optional().or(z.literal("")),
  serviceId: z.string().optional().or(z.literal("")),
  date: z.string().refine((d) => !Number.isNaN(Date.parse(d)), {message: "Fecha inválida."}),
  attendees: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "Selecciona al menos un asistente.",
  }),
}).refine((data) => {
  const hasEvent = !!data.eventId && data.eventId !== ""
  const hasService = !!data.serviceId && data.serviceId !== ""
  return hasEvent || hasService
}, {
  message: "Selecciona un evento o un servicio.",
  path: ["eventId"],
})
export type AttendanceFormData = z.infer<typeof attendanceSchema>

/* -------------------------------------------------------------------------- */
/*                          CONFIGURACIÓN DE IGLESIA                           */
/* -------------------------------------------------------------------------- */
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
export type ChurchSettingsFormData = z.infer<typeof churchSettingsSchema>

/* -------------------------------------------------------------------------- */
/*                          FORMULARIOS: IGLESIAS & LÍDERES                   */
/* -------------------------------------------------------------------------- */
export const churchFormSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  type: z.enum(["iglesia_hija", "celula"]),
  address: z.string().min(1, "La dirección es requerida"),
  city: z.string().min(1, "La ciudad es requerida"),
  state: z.string().min(1, "El estado es requerido"),
  phone: z.string().min(1, "El teléfono es requerido"),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  foundationDate: z.string().min(1, "La fecha de fundación es requerida"),
  status: z.enum(["activa", "en_desarrollo", "inactiva"]),
  memberCount: z.string().min(0, "El número de miembros debe ser positivo"),
  meetingDay: z.enum(["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"]),
  meetingTime: z.string().min(1, "La hora de reunión es requerida"),
  responsibleId: z.string().min(1, "El responsable es requerido"),
  assistantId: z.string().optional().or(z.literal("")),
  notes: z.string().optional(),
})
export type ChurchFormData = z.infer<typeof churchFormSchema>

export const churchResponsibleFormSchema = z.object({
  firstName: z.string().min(1, "El nombre es requerido"),
  lastName: z.string().min(1, "El apellido es requerido"),
  email: z.string().email("Email inválido"),
  phone: z.string().min(1, "El teléfono es requerido"),
  address: z.string().min(1, "La dirección es requerida"),
  birthDate: z.string().min(1, "La fecha de nacimiento es requerida"),
  gender: z.enum(["masculino", "femenino", "otro"]),
  maritalStatus: z.enum(["soltero", "casado", "divorciado", "viudo"]),
  position: z.enum(["pastor", "lider", "asistente", "coordinador"]),
  ordainedDate: z.string().optional().or(z.literal("")),
  experience: z.string().optional(),
  education: z.string().optional(),
  skills: z.string().optional(),
  emergencyContact: z.string().min(1, "El contacto de emergencia es requerido"),
  status: z.enum(["activo", "inactivo", "licencia"]),
  notes: z.string().optional(),
})
export type ChurchResponsibleFormData = z.infer<typeof churchResponsibleFormSchema>

export const churchSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  type: z.string().min(2, "El tipo debe tener al menos 2 caracteres"),
  address: z.string().min(3, "La dirección es requerida"),
  city: z.string().min(3, "La ciudad es requerida"),
  state: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Email inválido").optional(),
  foundationDate: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  status: z.string().min(2, "El estado debe tener al menos 2 caracteres"),
  responsibleId: z.number().int("El responsable es requerido"),
  assistantId: z.number().int("El asistente es requerido"),
  parentChurchId: z.number().optional().nullable(),
  notes: z.string().optional(),
})

export const churchQuerySchema = baseQuerySchema.extend({
  search: z.string().optional(),
  type: z.string().optional(),
  status: z.string().optional(),
  name: z.string().optional(),
})

export type ChurchInput = z.infer<typeof churchSchema>
export const updateChurchSchema = churchSchema.partial()
export type UpdateChurchInput = z.infer<typeof updateChurchSchema>


/* -------------------------------------------------------------------------- */
/*                                 ROLES                                 */
/* -------------------------------------------------------------------------- */
export const roleSchema = z.object({
  name: z.string().min(2, "El nombre del rol debe tener al menos 2 caracteres"),
  description: z.string().optional(),
  color: COLOR,
})

export const roleQuerySchema = z.object({
  search: z.string().optional(),
  orderBy: z.enum(["name", "createdAt"]).optional(),
  orderDirection: z.enum(["asc", "desc"]).optional(),
  page: z.coerce.number().min(1).default(1),
  perPage: z.coerce.number().min(1).max(100).default(10),
})


export type RoleInput = z.infer<typeof roleSchema>
export type RoleQuery = z.infer<typeof roleQuerySchema>

const formMemberTeamSchema = z.object({
  id: z.number(),
  memberTeamId: z.number().nullable().optional(),
  teamLead: z.boolean().default(false),
})

export const formMembersTeamSchema = z.object({
  members: z.array(formMemberTeamSchema)
})

export const incomeCategorySchema = z.object({
  name: z.string().min(2, "El nombre de la categoría debe tener al menos 2 caracteres"),
  description: z.string().optional(),
  color: COLOR,
  churchId: z.number().optional(),
  visible: z.boolean().default(true),
})

export const financeCategoriesQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["name", "createdAt"]).optional(),
  visible: z.string().optional(),
  search: z.string().optional(),
})

export const baseIncomeSchema = z.object({
  name: z.string().min(2, "El nombre es requerido"),
  categoryId: z.number().min(1, "Debe seleccionar una categoría"),
  amount: z
    .string()
    .min(1, "El monto es requerido")
    .refine((val) => {
      const num = Number.parseFloat(val)
      return !isNaN(num) && num > 0
    }, "Debe ser un número mayor a 0"),
  date: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  donor: z.string().optional(),
  memberId: z.number().optional(),
})

export const incomeSchema = baseIncomeSchema.refine(
  (data) => data.donor || data.memberId !== undefined,
  {
    message: "Debe ingresar un miembro o un donante",
    path: ["donor"], // puedes poner "memberId" si prefieres
  }
)

export const expenseCategorySchema = z.object({
  name: z.string().min(2, "El nombre de la categoría debe tener al menos 2 caracteres"),
  description: z.string().optional(),
  color: COLOR,
  churchId: z.number().optional(),
  visible: z.boolean().default(true),
})

export const expenseSchema = z.object({
  name: z.string().min(2, "El nombre es requerido"),
  categoryId: z.number().min(1, "Debe seleccionar una categoría"),
  amount: z
    .string()
    .min(1, "El monto es requerido")
    .refine((val) => {
      const num = Number.parseFloat(val)
      return !isNaN(num) && num > 0
    }, "Debe ser un número mayor a 0"),
  date: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
})

export const incomeQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["name", "amount", "date", "donor"]).optional(),
  categoryId: z.number().optional(),
  memberId: z.number().optional(),
  search: z.string().optional(),
})
// Nuevo esquema para campañas de donación
export const campaignSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  goal: z
    .string()
    .min(1, "La meta es requerida")
    .refine((val) => {
      const num = Number.parseFloat(val)
      return !isNaN(num) && num > 0
    }, "Debe ser un número mayor a 0"),
  startDate: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  endDate: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  categoryId: z.number().min(1, "Debe seleccionar una categoría"),
  churchId: z.number().optional().nullable(),
})

// Nuevo esquema para transferencias
export const transferSchema = z.object({
  fromFund: z.string().min(1, "Selecciona el fondo origen"),
  toFund: z.string().min(1, "Selecciona el fondo destino"),
  amount: z
    .string()
    .min(1, "El monto es requerido")
    .refine((val) => {
      const num = Number.parseFloat(val)
      return !isNaN(num) && num > 0
    }, "Debe ser un número mayor a 0"),
  reason: z.string().min(5, "El motivo debe tener al menos 5 caracteres"),
})

export type IncomeCategoryFormData = z.infer<typeof incomeCategorySchema>
export type IncomeFormData = z.infer<typeof incomeSchema>
export type ExpenseFormData = z.infer<typeof expenseSchema>
export type ExpenseCategoryFormData = z.infer<typeof expenseCategorySchema>
export type CampaignFormData = z.infer<typeof campaignSchema>
export type TransferFormData = z.infer<typeof transferSchema>


export const donationSchema = z.object({
  amount: z
    .string()
    .min(1, "El monto es requerido")
    .refine((val) => {
      const num = Number.parseFloat(val)
      return !isNaN(num) && num > 0
    }, "Debe ser un número mayor a 0"),
  date: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  donor: z.string().optional(),
  note: z.string().optional(),
  campaignId: z.number().min(1, "Debe seleccionar una campaña"),
  paymentMethodId: z.number().min(1, "Debe seleccionar un método de pago"),
  memberId: z.number().optional(),
})

export type DonationFormData = z.infer<typeof donationSchema>

export const paymentMethodSchema = z.object({
  name: z.string().min(2, "El nombre es requerido"),
})


/* -------------------------------------------------------------------------- */
/*                                 INVENTARIO                                 */
/* -------------------------------------------------------------------------- */
export const inventorySchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  description: z.string().optional(),
  code: z
    .string()
    .regex(/^[A-Z]{3}-\d{3}$/, "El código debe tener el formato ABC-123"),
  category: z.string().min(1, "La categoría es requerida"),
  condition: z.enum(["nuevo", "bueno", "usado", "reparado", "dañado", "fuera_servicio"]),
  location: z.string().min(1, "La ubicación es requerida"),
  acquisitionValue: z
    .string()
    .min(1, "El monto es requerido")
    .refine((val) => {
      const num = Number.parseFloat(val)
      return !isNaN(num) && num > 0
    }, "Debe ser un número mayor a 0"),
  acquisitionDate: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  responsibleId: z.number().min(1, "El responsable es requerido"),
  quantity: z.number().min(1, "La cantidad es requerida").default(1),
  churchId: number().optional(),
  notes: z.string().optional(),
})

export type InventoryFormData = z.infer<typeof inventorySchema>

export const inventoryQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["title", "date"]).optional(),
  name: z.string().optional(),
  //Filters
  category: z.string().optional(),
  condition: z.string().optional(),
  location: z.string().optional(),
})


export const serviceSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  time: z.string().min(1, "La hora es requerida"),
  description: z.string().optional(),
  churchId: z.number().optional(),
  expectedAttendees: z.number().optional(),
  day: z.string().min(1, "El día es requerido"),
})

export const serviceQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["name", "day"]).optional(),
  name: z.string().optional(),
  day: z.string().optional(),
})

export type ServiceFormData = z.infer<typeof serviceSchema>

/* -------------------------------------------------------------------------- */
/*                                AUDIT LOGS                                  */
/* -------------------------------------------------------------------------- */
export const auditLogSchema = z.object({
  action: z.string().min(2, "La acción es requerida"),
  entity: z.string().min(1, "La entidad es requerida"),
  entityId: z.string().optional().or(z.literal("")),
  description: z.string().optional(),
  metadata: z.unknown().optional(),
  success: z.coerce.boolean().default(true),
  userId: z.number().optional(),
});
export type AuditLogInput = z.infer<typeof auditLogSchema>

export const auditLogQuerySchema = baseQuerySchema.extend({
  action: z.string().optional(),
  entity: z.string().optional(),
  userId: z.coerce.number().optional(),
  success: z.union([z.literal("true"), z.literal("false")]).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  orderBy: z.enum(["createdAt", "action", "entity", "userId", "success"]).optional(),
})
export type AuditLogQuery = z.infer<typeof auditLogQuerySchema>

/* -------------------------------------------------------------------------- */
/*                                   CURSOS                                   */
/* -------------------------------------------------------------------------- */
export const courseSchema = z.object({
  title: z.string().min(3, "El título debe tener al menos 3 caracteres"),
  description: z.string().optional(),
  level: z.enum(["basico", "intermedio", "avanzado"]),
  status: z.enum(["borrador", "publicado", "archivado"]),
  churchId: z.number().optional(),

})
export type CourseFormData = z.infer<typeof courseSchema>

export const courseQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["title", "createdAt"]).optional(),
  level: z.string().optional(),
  status: z.string().optional(),
  churchId: z.coerce.number().optional(),
})

export const courseLessonSchema = z.object({
  title: z.string().min(2, "El título de la lección es requerido"),
  content: z.string().optional(),
  order: z.number().optional(),
  durationMinutes: z.number().optional(),
  isPublished: z.boolean().optional(),
})
export type CourseLessonFormData = z.infer<typeof courseLessonSchema>

export const courseEnrollmentSchema = z.object({
  memberId: z.number().min(1, "Debe seleccionar un miembro"),
})
export type CourseEnrollmentFormData = z.infer<typeof courseEnrollmentSchema>

export const lessonProgressSchema = z.object({
  enrollmentId: z.number().min(1),
  lessonId: z.number().min(1),
  completed: z.boolean(),
})
export type LessonProgressFormData = z.infer<typeof lessonProgressSchema>


export const responsibilitiesSchema = z.object({
  name: z.string().min(2, "El nombre es requerido"),
})

export type ResponsibilitiesFormData = z.infer<typeof responsibilitiesSchema>