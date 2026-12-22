const DOCS_ROUTE_MAP: ReadonlyArray<readonly [string, string]> = [
  ["/finances/donation-certificates", "/docs/finanzas"],
  ["/finances/commercial-users", "/docs/facturacion"],
  ["/finances/invoices", "/docs/facturacion"],
  ["/platform/daily-verses", "/docs/versiculo-diario"],
  ["/communication-templates", "/docs/comunicaciones"],
  ["/church-responsibles", "/docs/iglesias-distritos"],
  ["/spiritual-tracking", "/docs/miembros"],
  ["/event-collections", "/docs/eventos"],
  ["/daily-challenges", "/docs/reto-diario"],
  ["/schools-training", "/docs/citas-escuelas"],
  ["/pastoral-visits", "/docs/visitas-pastorales"],
  ["/prayer-requests", "/docs/peticiones-oracion"],
  ["/storage-manager", "/docs/almacenamiento-qr"],
  ["/kids-checkin", "/docs/check-in-infantil"],
  ["/reading-plans", "/docs/planes-lectura"],
  ["/qr-generator", "/docs/almacenamiento-qr"],
  ["/small-groups", "/docs/grupos-pequenos"],
  ["/volunteering", "/docs/equipos-voluntariado"],
  ["/worship", "/docs/alabanza"],
  ["/appointments", "/docs/citas-escuelas"],
  ["/notifications", "/docs/comunicaciones"],
  ["/testimonies", "/docs/testimonios"],
  ["/audit-logs", "/docs/auditoria-respaldos"],
  ["/attendance", "/docs/asistencia-servicios"],
  ["/dashboard", "/docs/dashboard"],
  ["/employees", "/docs/personal-contratos"],
  ["/districts", "/docs/iglesias-distritos"],
  ["/inventory", "/docs/inventario"],
  ["/settings", "/docs/configuracion"],
  ["/absences", "/docs/personal-contratos"],
  ["/calendar", "/docs/eventos"],
  ["/churches", "/docs/iglesias-distritos"],
  ["/finances", "/docs/finanzas"],
  ["/planning", "/docs/eventos"],
  ["/services", "/docs/asistencia-servicios"],
  ["/backups", "/docs/auditoria-respaldos"],
  ["/exports", "/docs/almacenamiento-qr"],
  ["/imports", "/docs/almacenamiento-qr"],
  ["/members", "/docs/miembros"],
  ["/pastors", "/docs/personal-contratos"],
  ["/profile", "/docs/introduccion"],
  ["/sermons", "/docs/predicas-series"],
  ["/events", "/docs/eventos"],
  ["/roles", "/docs/usuarios-roles"],
  ["/tasks", "/docs/equipos-voluntariado"],
  ["/teams", "/docs/equipos-voluntariado"],
  ["/users", "/docs/usuarios-roles"],
  ["/chat", "/docs/comunicaciones"],
  ["/news", "/docs/comunicaciones"],
];

/**
 * Resolves the documentation path for a given dashboard pathname.
 */
export function getDocsUrlForPath(pathname: string): string {
  const withoutLocale = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/";
  for (const [prefix, docsUrl] of DOCS_ROUTE_MAP) {
    if (withoutLocale === prefix || withoutLocale.startsWith(`${prefix}/`)) {
      return docsUrl;
    }
  }
  return "/docs";
}
