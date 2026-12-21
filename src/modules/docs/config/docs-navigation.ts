import type { DocCategoryKey, DocStatus } from "../types";

export interface DocModuleConfig {
  slug: string;
  title: string;
  description: string;
  category: DocCategoryKey;
  status: DocStatus;
}

export const DOC_CATEGORIES: readonly DocCategoryKey[] = [
  "core",
  "administration",
  "people",
  "ministry",
  "finances",
  "communications",
  "platform",
];

const m = (
  slug: string,
  title: string,
  description: string,
  category: DocCategoryKey,
  status: DocStatus,
): DocModuleConfig => ({ slug, title, description, category, status });

export const DOCS_MODULES: readonly DocModuleConfig[] = [
  m("introduccion", "Introducción y Acceso", "Primeros pasos, inicio de sesión, autenticación 2FA y perfil de usuario.", "core", "estable"),
  m("dashboard", "Panel Principal", "Indicadores clave, gráficas de actividad y resumen general de la iglesia.", "core", "estable"),
  m("configuracion", "Configuración", "Ajustes globales de la plataforma, apariencia y preferencias del sistema.", "core", "estable"),
  m("usuarios-roles", "Usuarios y Roles", "Gestión de cuentas, matriz de permisos y asignación de usuarios a iglesias.", "administration", "estable"),
  m("iglesias-distritos", "Iglesias y Distritos", "Red jerárquica de sedes, distritos, responsables y metadatos.", "administration", "estable"),
  m("auditoria-respaldos", "Auditoría y Respaldos", "Registros de auditoría de cambios y gestión de copias de seguridad.", "administration", "estable"),
  m("miembros", "Miembros y Visitantes", "Directorio de membresía, familia, preferencias, cumpleaños y seguimiento espiritual.", "people", "estable"),
  m("personal-contratos", "Pastores, Empleados y Contratos", "Gestión de pastores, empleados, contratos laborales y solicitudes de ausencia.", "people", "estable"),
  m("visitas-pastorales", "Cuidado Pastoral y Visitas", "Alertas por inasistencia de 21 días, programación de visitas domiciliarias y seguimiento.", "people", "estable"),
  m("eventos", "Eventos y Colecciones", "Planificación de eventos, inscripciones, check-in y colecciones de ítems.", "ministry", "estable"),
  m("asistencia-servicios", "Asistencia y Servicios", "Control de servicios recurrentes, excepciones por fecha especial, asistencia, carnet digital QR y seguimiento.", "ministry", "estable"),
  m("equipos-voluntariado", "Equipos, Tareas y Voluntariado", "Organización de ministerios, tablero de tareas y convocatorias de servicio.", "ministry", "estable"),
  m("alabanza", "Ministerio de Alabanza", "Grupos de alabanza, programaciones de servicios, setlists, biblioteca de canciones ChordPro, plantillas y recordatorios.", "ministry", "estable"),
  m("citas-escuelas", "Citas Pastorales y Escuelas", "Agenda de citas pastorales, portal del estudiante y certificados UUID de cursos.", "ministry", "estable"),
  m("inventario", "Inventario", "Control de activos, equipos y recursos físicos asignados a cada sede.", "ministry", "estable"),
  m("peticiones-oracion", "Peticiones de Oración", "Muro de intercesión, moderación pastoral y seguimiento de oraciones respondidas.", "ministry", "estable"),
  m("grupos-pequenos", "Grupos Pequeños y Células", "Directorio de células, aprobación de miembros y sesiones semanales con asistencia.", "ministry", "estable"),
  m("planes-lectura", "Planes de Lectura y Devocionales", "Planes bíblicos por días, racha diaria de lectura y notas personales.", "ministry", "estable"),
  m("predicas-series", "Biblioteca de Prédicas y Series", "Catálogo multimedia de prédicas, series, audio, video y guías de estudio.", "ministry", "estable"),
  m("check-in-infantil", "Check-in Infantil Seguro", "Pre-check-in desde la app, estación, salones por edad, aviso a los padres y entrega segura con código y foto.", "ministry", "estable"),
  m("reto-diario", "Reto Diario", "Preguntas bíblicas diarias con puntos, rachas y ranking de miembros.", "ministry", "estable"),
  m("finanzas", "Finanzas y Donaciones", "Ingresos, gastos, ofrendas en línea con Stripe y certificados anuales de donación.", "finances", "estable"),
  m("facturacion", "Facturación", "Emisión de facturas, reglas contables, terceros e integración con Siigo.", "finances", "beta"),
  m("comunicaciones", "Comunicaciones y Noticias", "Publicación de noticias, plantillas de mensajes, notificaciones y chat.", "communications", "estable"),
  m("almacenamiento-qr", "Almacenamiento y Códigos QR", "Gestor de archivos por carpetas con visibilidad y generador de códigos QR.", "communications", "estable"),
  m("testimonios", "Muro de Testimonios", "Moderación de testimonios de la congregación, publicación anónima y reacciones.", "communications", "estable"),
  m("versiculo-diario", "Versículo Diario", "Devocionales diarios globales, asignaciones, aprobación y analíticas.", "platform", "estable"),
  m("app-movil-seguridad", "App Móvil, Push FCM y Seguridad", "Ecosistema móvil para miembros, notificaciones Push FCM y aislamiento multi-iglesia.", "platform", "estable"),
];
