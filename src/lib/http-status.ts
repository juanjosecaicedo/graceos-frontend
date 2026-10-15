/**
 * HTTP Status Codes
 * Mapeo de nombres de estados HTTP a sus códigos numéricos
 */

export const HTTP_STATUS = {
  // 1xx Informational
  CONTINUE: 100,
  SWITCHING_PROTOCOLS: 101,
  PROCESSING: 102,

  // 2xx Success
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NON_AUTHORITATIVE_INFORMATION: 203,
  NO_CONTENT: 204,
  RESET_CONTENT: 205,
  PARTIAL_CONTENT: 206,

  // 3xx Redirection
  MULTIPLE_CHOICES: 300,
  MOVED_PERMANENTLY: 301,
  FOUND: 302,
  SEE_OTHER: 303,
  NOT_MODIFIED: 304,
  USE_PROXY: 305,
  TEMPORARY_REDIRECT: 307,
  PERMANENT_REDIRECT: 308,

  // 4xx Client Error
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  PAYMENT_REQUIRED: 402,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  NOT_ACCEPTABLE: 406,
  PROXY_AUTHENTICATION_REQUIRED: 407,
  REQUEST_TIMEOUT: 408,
  CONFLICT: 409,
  GONE: 410,
  LENGTH_REQUIRED: 411,
  PRECONDITION_FAILED: 412,
  PAYLOAD_TOO_LARGE: 413,
  URI_TOO_LONG: 414,
  UNSUPPORTED_MEDIA_TYPE: 415,
  RANGE_NOT_SATISFIABLE: 416,
  EXPECTATION_FAILED: 417,
  IM_A_TEAPOT: 418,
  MISDIRECTED_REQUEST: 421,
  UNPROCESSABLE_ENTITY: 422,
  LOCKED: 423,
  FAILED_DEPENDENCY: 424,
  TOO_EARLY: 425,
  UPGRADE_REQUIRED: 426,
  PRECONDITION_REQUIRED: 428,
  TOO_MANY_REQUESTS: 429,
  REQUEST_HEADER_FIELDS_TOO_LARGE: 431,
  UNAVAILABLE_FOR_LEGAL_REASONS: 451,

  // 5xx Server Error
  INTERNAL_SERVER_ERROR: 500,
  NOT_IMPLEMENTED: 501,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
  HTTP_VERSION_NOT_SUPPORTED: 505,
  VARIANT_ALSO_NEGOTIATES: 506,
  INSUFFICIENT_STORAGE: 507,
  LOOP_DETECTED: 508,
  NOT_EXTENDED: 510,
  NETWORK_AUTHENTICATION_REQUIRED: 511,
} as const

/**
 * Tipo para los códigos de estado HTTP
 */
export type HttpStatusCode = typeof HTTP_STATUS[keyof typeof HTTP_STATUS]

/**
 * Tipo para los nombres de estado HTTP
 */
export type HttpStatusName = keyof typeof HTTP_STATUS

/**
 * Función helper para obtener el código de estado por nombre
 * @param statusName - Nombre del estado HTTP
 * @returns Código numérico del estado HTTP
 */
export function getStatusCode(statusName: HttpStatusName): HttpStatusCode {
  return HTTP_STATUS[statusName]
}

/**
 * Función helper para verificar si un código es de error del servidor (5xx)
 * @param code - Código de estado HTTP
 * @returns true si es un error del servidor
 */
export function isServerError(code: number): boolean {
  return code >= 500 && code < 600
}

/**
 * Función helper para verificar si un código es de error del cliente (4xx)
 * @param code - Código de estado HTTP
 * @returns true si es un error del cliente
 */
export function isClientError(code: number): boolean {
  return code >= 400 && code < 500
}

/**
 * Función helper para verificar si un código es de éxito (2xx)
 * @param code - Código de estado HTTP
 * @returns true si es un código de éxito
 */
export function isSuccess(code: number): boolean {
  return code >= 200 && code < 300
}

/**
 * Mensajes de estado HTTP en español
 */
export const HTTP_STATUS_MESSAGES = {
  [HTTP_STATUS.OK]: 'OK',
  [HTTP_STATUS.CREATED]: 'Creado',
  [HTTP_STATUS.ACCEPTED]: 'Aceptado',
  [HTTP_STATUS.NO_CONTENT]: 'Sin contenido',
  [HTTP_STATUS.BAD_REQUEST]: 'Solicitud incorrecta',
  [HTTP_STATUS.UNAUTHORIZED]: 'No autorizado',
  [HTTP_STATUS.FORBIDDEN]: 'Prohibido',
  [HTTP_STATUS.NOT_FOUND]: 'No encontrado',
  [HTTP_STATUS.METHOD_NOT_ALLOWED]: 'Método no permitido',
  [HTTP_STATUS.CONFLICT]: 'Conflicto',
  [HTTP_STATUS.UNPROCESSABLE_ENTITY]: 'Entidad no procesable',
  [HTTP_STATUS.TOO_MANY_REQUESTS]: 'Demasiadas solicitudes',
  [HTTP_STATUS.INTERNAL_SERVER_ERROR]: 'Error interno del servidor',
  [HTTP_STATUS.NOT_IMPLEMENTED]: 'No implementado',
  [HTTP_STATUS.BAD_GATEWAY]: 'Puerta de enlace incorrecta',
  [HTTP_STATUS.SERVICE_UNAVAILABLE]: 'Servicio no disponible',
  [HTTP_STATUS.GATEWAY_TIMEOUT]: 'Tiempo de espera de puerta de enlace agotado',
} as const

/**
 * Función helper para obtener el mensaje de estado en español
 * @param code - Código de estado HTTP
 * @returns Mensaje en español del estado HTTP
 */
export function getStatusMessage(code: HttpStatusCode): string {
  const messages: Record<number, string> = HTTP_STATUS_MESSAGES;
  return messages[code] || 'Estado desconocido';
}