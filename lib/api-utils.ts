import type { NextRequest } from "next/server"

/**
 * Helper mínimo para validar permisos y datos en las APIs.
 * Sustitúyelo por tu lógica real cuando esté lista.
 */
export async function validateRequest(
  req: NextRequest,
  options?: {
    permissions?: string[]
    schema?: unknown
  },
) {
  // 1.  Aquí se debería verificar JWT / sesión
  // 2.  Comprobar permisos (`options.permissions`)
  // 3.  Validar `req` contra `options.schema` (Zod, etc.)

  //  ── Implementación “stub” solo para que el build no falle ──
  return {
    user: null,
    hasPermission: () => true,
    body: await req.json().catch(() => ({})),
  }
}
