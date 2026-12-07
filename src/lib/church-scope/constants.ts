export const CHURCH_COOKIE = "graceos_church";
export const CHURCH_HEADER = "X-Church-Id";

/**
 * Endpoints de Laravel globales o personales: nunca reciben la sede activa.
 * Se compara el primer segmento de la ruta.
 */
export const CHURCH_UNSCOPED_API =
  /^(me|auth|2fa|profile|notifications|chat|broadcasting|roles|permissions|users|user-churches|configurations|timezones|districts|churches|daily-verses?|bible-books|income-categories|expense-categories|donation-campaign-categories|appointment-categories|custom-meta-fields|backups|feedbacks|commercial-users|commercial-user-contact-information|responsibilities|qr-codes|public)(?=$|[/?])/;

/** Páginas (sin el prefijo de idioma) que no dependen de la sede. */
export const CHURCH_UNSCOPED_PAGES =
  /^\/(profile|notifications|chat|roles|users|settings|districts|churches|church-responsibles|platform|backups|qr-generator)(?=$|\/)/;
