import { NextResponse } from "next/server"
import { HTTP_STATUS } from "@/lib/http-status"

/**
 * Códigos de error MySQL y mensajes amigables en español.
 */
const MYSQL_ERROR_MESSAGES: Record<string, { message: string; status: number }> = {
  // Clave duplicada (unique constraint violated)
  ER_DUP_ENTRY: {
    message: "Ya existe un registro con ese valor. Por favor verifica los datos e intenta de nuevo.",
    status: HTTP_STATUS.CONFLICT,
  },
  // FK referencia no encontrada (el registro padre no existe)
  ER_NO_REFERENCED_ROW_2: {
    message: "El registro relacionado no existe. Por favor verifica los datos seleccionados.",
    status: HTTP_STATUS.UNPROCESSABLE_ENTITY,
  },
  ER_NO_REFERENCED_ROW: {
    message: "El registro relacionado no existe. Por favor verifica los datos seleccionados.",
    status: HTTP_STATUS.UNPROCESSABLE_ENTITY,
  },
  // FK restricción (no se puede eliminar porque tiene dependientes)
  ER_ROW_IS_REFERENCED_2: {
    message: "No se puede eliminar este registro porque tiene registros asociados.",
    status: HTTP_STATUS.CONFLICT,
  },
  ER_ROW_IS_REFERENCED: {
    message: "No se puede eliminar este registro porque tiene registros asociados.",
    status: HTTP_STATUS.CONFLICT,
  },
  // Datos demasiado largos para la columna
  ER_DATA_TOO_LONG: {
    message: "Uno o más valores ingresados son demasiado largos.",
    status: HTTP_STATUS.BAD_REQUEST,
  },
  // Campo requerido con valor NULL
  ER_BAD_NULL_ERROR: {
    message: "Hay campos requeridos sin valor.",
    status: HTTP_STATUS.BAD_REQUEST,
  },
  // Tipo de dato incorrecto
  ER_TRUNCATED_WRONG_VALUE: {
    message: "Uno o más valores ingresados tienen un formato incorrecto.",
    status: HTTP_STATUS.BAD_REQUEST,
  },
  ER_WRONG_VALUE_COUNT_ON_ROW: {
    message: "La cantidad de valores proporcionados no coincide con la estructura esperada.",
    status: HTTP_STATUS.BAD_REQUEST,
  },
  // Tabla no encontrada (error de configuración)
  ER_NO_SUCH_TABLE: {
    message: "Error de configuración en la base de datos.",
    status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
  },
  // Acceso denegado a BD
  ER_ACCESS_DENIED_ERROR: {
    message: "Error de conexión a la base de datos.",
    status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
  },
  // Lock timeout (concurrencia)
  ER_LOCK_WAIT_TIMEOUT: {
    message: "El servidor está ocupado, por favor intenta de nuevo en unos momentos.",
    status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
  },
  ER_LOCK_DEADLOCK: {
    message: "El servidor está ocupado, por favor intenta de nuevo en unos momentos.",
    status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
  },
}

/**
 * Mensajes de error amigables por campo duplicado (analiza el nombre de la constraint).
 * El key es un substring del nombre de la constraint de MySQL (key name).
 */
const DUP_ENTRY_FIELD_MESSAGES: Record<string, string> = {
  email: "El email ingresado ya está registrado.",
  phone: "El teléfono ingresado ya está registrado.",
  nit: "El NIT ingresado ya está registrado.",
  document: "El número de documento ya está registrado.",
  code: "El código ingresado ya está en uso.",
  name: "El nombre ingresado ya está en uso.",
  slug: "El identificador ingresado ya está en uso.",
}

/**
 * Extrae el código del error de MySQL/Knex desde múltiples estructuras posibles.
 */
function extractMysqlError(e: unknown): { code: string; keyName?: string } | null {
  if (!e || typeof e !== "object") return null

  const err = e as Record<string, any>

  // Knex envuelve el error de MySQL en `cause`
  const mysqlErr = err.cause ?? err

  const code = mysqlErr.code ?? mysqlErr.errno?.toString()
  if (!code) return null

  const keyName: string | undefined =
    mysqlErr.sqlMessage ?? mysqlErr.message ?? undefined

  return { code, keyName }
}

/**
 * Obtiene un mensaje más específico para errores de clave duplicada.
 * Intenta identificar el campo a partir del mensaje de MySQL.
 */
function getDupEntryMessage(sqlMessage?: string): string {
  if (!sqlMessage) {
    return MYSQL_ERROR_MESSAGES.ER_DUP_ENTRY.message
  }

  const lower = sqlMessage.toLowerCase()
  for (const [field, message] of Object.entries(DUP_ENTRY_FIELD_MESSAGES)) {
    if (lower.includes(field)) {
      return message
    }
  }

  return MYSQL_ERROR_MESSAGES.ER_DUP_ENTRY.message
}

/**
 * Manejador centralizado de errores para rutas de API.
 *
 * @param e - El error capturado en el bloque catch
 * @param context - Descripción breve de la operación (para logs del servidor)
 * @returns NextResponse con mensaje amigable y HTTP status apropiado
 *
 * @example
 * } catch (e) {
 *   return handleApiError(e, 'crear usuario')
 * }
 */
export function handleApiError(e: unknown, context?: string): NextResponse {
  const contextLabel = context ? `[${context}]` : ""

  // Log completo del error en servidor (nunca se envía al frontend)
  console.error(`API Error ${contextLabel}:`, e)

  const mysqlError = extractMysqlError(e)

  if (mysqlError) {
    const { code, keyName } = mysqlError

    if (code === "ER_DUP_ENTRY") {
      const message = getDupEntryMessage(keyName)
      return NextResponse.json(
        { error: message },
        { status: HTTP_STATUS.CONFLICT }
      )
    }

    const knownError = MYSQL_ERROR_MESSAGES[code]
    if (knownError) {
      return NextResponse.json(
        { error: knownError.message },
        { status: knownError.status }
      )
    }

    // Error de BD desconocido - no exponer detalles al frontend
    return NextResponse.json(
      { error: "Error en la base de datos. Por favor intenta de nuevo." },
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    )
  }

  // Error de JavaScript genérico
  const message =
    e instanceof Error ? e.message : "Error interno del servidor."

  // Si el error de la app tiene un status HTTP adjunto (e.g. errores explícitos lanzados)
  const appError = e as Record<string, any>
  if (appError?.status && typeof appError.status === "number") {
    return NextResponse.json(
      { error: message },
      { status: appError.status }
    )
  }

  return NextResponse.json(
    { error: "Error interno del servidor. Por favor intenta de nuevo." },
    { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
  )
}
