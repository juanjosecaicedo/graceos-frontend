import {createEnv} from "@t3-oss/env-nextjs"
import {z} from "zod"

// Detectar si estamos en build time
const isBuilding = process.env.NEXT_PHASE === "phase-production-build" ||
  process.env.NODE_ENV === "production" && !process.env.DATABASE_URL

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().optional(),
    DB_PASSWORD: z.string().optional(),
    DB_ROOT_PASSWORD: z.string().optional(),
    DB_USER: z.string().optional(),
    DB_HOST: z.string().optional(),
    DB_PORT: z.string().optional(),
    DB_NAME: z.string().optional(),
  },
  createFinalSchema: (env) => {
    // Si estamos en build, retornar schema sin validación estricta
    if (isBuilding) {
      return z.object(env).transform((val) => ({
        ...val,
        DATABASE_URL: val.DATABASE_URL || "mysql://build:build@localhost:3306/build",
        DB_HOST: val.DB_HOST || "localhost",
        DB_NAME: val.DB_NAME || "build",
        DB_PASSWORD: val.DB_PASSWORD || "build",
        DB_PORT: val.DB_PORT || "3306",
        DB_USER: val.DB_USER || "build",
      }))
    }

    // En runtime, validación estricta
    return z
      .object(env)
      .refine(
        (v) =>
          Boolean(v.DATABASE_URL) ||
          (Boolean(v.DB_USER) &&
            Boolean(v.DB_HOST) &&
            Boolean(v.DB_PORT) &&
            Boolean(v.DB_NAME)),
        {
          message:
            "Debe proporcionar DATABASE_URL o todas las variables DB_USER, DB_HOST, DB_PORT y DB_NAME",
        },
      )
      .transform((val) => {
        const { DB_HOST, DB_NAME, DB_PASSWORD, DB_PORT, DB_USER, DATABASE_URL, ...rest } = val
        return {
          ...rest,
          DB_HOST,
          DB_NAME,
          DB_PASSWORD,
          DB_PORT,
          DB_USER,
          DATABASE_URL:
            DATABASE_URL ?? `mysql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}`,
        }
      })
  },
  emptyStringAsUndefined: true,
  experimental__runtimeEnv: process.env,
  skipValidation: isBuilding,
})