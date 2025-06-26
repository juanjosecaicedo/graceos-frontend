import { pgTable, serial, varchar, text, timestamp, integer, boolean, json } from "drizzle-orm/pg-core"

export const qrCodes = pgTable("qr_codes", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  content: text("content").notNull(), // URL, texto, vCard, etc.
  type: varchar("type", { length: 50 }).notNull(), // url, text, email, phone, wifi, vcard, event

  // Configuración de diseño
  size: integer("size").default(300), // Tamaño en píxeles
  errorCorrectionLevel: varchar("error_correction_level", { length: 1 }).default("M"), // L, M, Q, H

  // Colores
  foregroundColor: varchar("foreground_color", { length: 7 }).default("#000000"),
  backgroundColor: varchar("background_color", { length: 7 }).default("#FFFFFF"),

  // Logo/Imagen central
  hasLogo: boolean("has_logo").default(false),
  logoUrl: varchar("logo_url", { length: 500 }),
  logoSize: integer("logo_size").default(60), // Porcentaje del QR

  // Estilo de puntos
  dotStyle: varchar("dot_style", { length: 20 }).default("square"), // square, rounded, dots, classy
  cornerStyle: varchar("corner_style", { length: 20 }).default("square"), // square, rounded, extra-rounded

  // Marco y decoración
  hasFrame: boolean("has_frame").default(false),
  frameStyle: varchar("frame_style", { length: 20 }).default("none"), // none, simple, banner, bottom-frame
  frameText: varchar("frame_text", { length: 100 }),
  frameColor: varchar("frame_color", { length: 7 }).default("#000000"),

  // Gradientes
  hasGradient: boolean("has_gradient").default(false),
  gradientType: varchar("gradient_type", { length: 20 }).default("linear"), // linear, radial
  gradientDirection: varchar("gradient_direction", { length: 20 }).default("to-right"), // to-right, to-bottom, diagonal
  gradientStartColor: varchar("gradient_start_color", { length: 7 }),
  gradientEndColor: varchar("gradient_end_color", { length: 7 }),

  // Metadatos
  category: varchar("category", { length: 50 }).default("general"), // general, event, contact, marketing, inventory
  tags: json("tags").$type<string[]>().default([]),

  // Estadísticas
  scanCount: integer("scan_count").default(0),
  lastScanned: timestamp("last_scanned"),

  // Control
  isActive: boolean("is_active").default(true),
  expiresAt: timestamp("expires_at"),
  createdBy: varchar("created_by", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

export type QRCode = typeof qrCodes.$inferSelect
export type NewQRCode = typeof qrCodes.$inferInsert
