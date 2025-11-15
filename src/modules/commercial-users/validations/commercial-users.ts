import { z as zod } from "zod";

// Query params (lista/paginación)
export const commercialUserQuerySchema = zod.object({
  search: zod.string().optional().default(""),
  page: zod.coerce.number().int().positive().default(1),
  perPage: zod.coerce.number().int().positive().max(100).default(10),
  sortBy: zod.string().optional(),
  sortOrder: zod.enum(["asc", "desc"]).optional(),
});

// Step 1: Datos del usuario comercial (tabla commercial_users)
export const commercialUserStep1Schema = zod.object({
  documentType: zod.enum([
    "NIT",
    "Cédula de ciudadanía",
    "Cédula de extranjería",
    "Pasaporte",
    "Otro",
  ], { required_error: "El tipo de documento es requerido" }),
  document: zod
    .string({ required_error: "El documento es requerido" })
    .trim()
    .min(3, "El documento debe tener al menos 3 caracteres")
    .max(150, "Máximo 150 caracteres"),
  name: zod
    .string({ required_error: "El nombre es requerido" })
    .trim()
    .min(2, "El nombre es muy corto")
    .max(150, "Máximo 150 caracteres"),
  commercialName: zod.string().trim().max(150, "Máximo 150 caracteres").optional().or(zod.literal("")),
  personType: zod.enum(["Persona natural", "Persona jurídica"], { required_error: "El tipo de persona es requerido" }),
  businessPartnerType: zod.enum(["Proveedor", "Cliente", "Proveedor y Cliente"], { required_error: "El tipo de socio comercial es requerido" }),
  sector: zod.enum(["Comercial", "Industrial", "Servicios", "Otro"], { required_error: "El sector es requerido" }),
  ciiu: zod.string().trim().max(150, "Máximo 150 caracteres").optional().or(zod.literal("")),
});

// Step 2: Información de contacto (tabla commercial_users_contact_information)
export const commercialUserStep2Schema = zod.object({
  address: zod
    .string({ required_error: "La dirección es requerida" })
    .trim()
    .min(3, "La dirección es muy corta")
    .max(150, "Máximo 150 caracteres"),
  city: zod.string({ required_error: "La ciudad es requerida" }).trim().min(2).max(150),
  state: zod.string({ required_error: "El estado/departamento es requerido" }).trim().min(2).max(150),
  country: zod.string({ required_error: "El país es requerido" }).trim().min(2).max(150),
  zipCode: zod.string().trim().max(150).optional().or(zod.literal("")),
  phone: zod
    .string({ required_error: "El teléfono es requerido" })
    .trim()
    .min(5, "El teléfono es muy corto")
    .max(150, "Máximo 150 caracteres"),
  phone2: zod.string().trim().max(150).optional().or(zod.literal("")),
  email: zod
    .string({ required_error: "El email es requerido" })
    .trim()
    .email("Email inválido")
    .max(150, "Máximo 150 caracteres"),
});

// Formulario completo (dos pasos)
export const commercialUserSchema = commercialUserStep1Schema.merge(commercialUserStep2Schema);

export type CommercialUserFormData = zod.infer<typeof commercialUserSchema>;

// Create y Update payloads
export const commercialUserCreateSchema = commercialUserSchema;
export const commercialUserUpdateSchema = commercialUserSchema.partial();