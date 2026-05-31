import { z as zod } from "zod";

export const commercialUserQuerySchema = zod.object({
  search: zod.string().optional().default(""),
  page: zod.coerce.number().int().positive().default(1),
  per_page: zod.coerce.number().int().positive().max(100).default(10),
  sort_by: zod.string().optional(),
  sort_order: zod.enum(["asc", "desc"]).optional(),
});

export const commercialUserStep1Schema = zod.object({
  document_type: zod.enum(
    ["NIT", "Cédula de ciudadanía", "Cédula de extranjería", "Pasaporte", "Otro"],
    { required_error: "El tipo de documento es requerido" }
  ),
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
  commercial_name: zod.string().trim().max(150, "Máximo 150 caracteres").optional().or(zod.literal("")),
  person_type: zod.enum(["Persona natural", "Persona jurídica"], {
    required_error: "El tipo de persona es requerido",
  }),
  business_partner_type: zod.enum(["Proveedor", "Cliente", "Proveedor y Cliente"], {
    required_error: "El tipo de socio comercial es requerido",
  }),
  sector: zod.enum(["Comercial", "Industrial", "Servicios", "Otro"], {
    required_error: "El sector es requerido",
  }),
  ciiu: zod.string().trim().max(150, "Máximo 150 caracteres").optional().or(zod.literal("")),
});

export const commercialUserStep2Schema = zod.object({
  address: zod
    .string({ required_error: "La dirección es requerida" })
    .trim()
    .min(3, "La dirección es muy corta")
    .max(150, "Máximo 150 caracteres"),
  city: zod.string({ required_error: "La ciudad es requerida" }).trim().min(2).max(150),
  state: zod
    .string({ required_error: "El estado/departamento es requerido" })
    .trim()
    .min(2)
    .max(150),
  country: zod.string({ required_error: "El país es requerido" }).trim().min(2).max(150),
  zip_code: zod.string().trim().max(150).optional().or(zod.literal("")),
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

export const commercialUserSchema = commercialUserStep1Schema.merge(commercialUserStep2Schema);

export type CommercialUserFormData = zod.infer<typeof commercialUserSchema>;

export const commercialUserCreateSchema = commercialUserSchema;
export const commercialUserUpdateSchema = commercialUserSchema.partial();
