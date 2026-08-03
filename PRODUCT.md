# Producto

<!-- impeccable:product-schema 1 -->

## Plataforma

web

## Usuarios

GraceOS es un producto SaaS multi-cliente: cada iglesia u organización religiosa es un cliente independiente (tenant), con su propia red interna de iglesia madre, células, sedes y/o distritos. Dentro de cada organización cliente, los usuarios son personal administrativo — pastores, líderes, tesoreros, secretarios y equipos ministeriales — con roles y permisos granulares por módulo (`church_ids`, roles, permisos). No son los miembros/feligreses finales quienes usan la interfaz; son quienes administran la operación de la iglesia.

## Propósito del Producto

Sistema integral de administración de iglesias: gestión de miembros y visitantes, finanzas (ingresos, gastos, donaciones, campañas), eventos y asistencia, equipos y ministerios/voluntariado, seguimiento pastoral y crecimiento espiritual, cursos y formación, inventario, facturación electrónica, generación de códigos QR, y comunicación/noticias. Reemplaza hojas de cálculo y herramientas sueltas por un sistema único donde cada iglesia cliente administra toda su operación.

## Posicionamiento

La integración con Siigo (facturación electrónica para Colombia/LatAm) y el cumplimiento fiscal local es el diferenciador clave frente a plataformas genéricas de gestión de iglesias (Planning Center, ChurchTrac, etc.), que no resuelven requisitos fiscales de la región.

## Contexto Operativo

- Multi-iglesia por cliente: iglesia madre + células/sedes + distritos, con líderes y responsables asignados por unidad.
- El frontend Next.js no tiene base de datos propia; es un proxy hacia un backend Laravel (JSON:API) que concentra todo el estado persistente.
- Autenticación por credenciales (NextAuth) con sesión que porta permisos, rol y `church_ids` del usuario.
- Uso diario esperado tipo panel administrativo: listados, formularios, calendarios, reportes y estadísticas — no una app orientada al feligrés final.

## Capacidades y Restricciones

Módulos confirmados en el código: miembros y visitantes, finanzas (ingresos/gastos/categorías, donaciones, campañas de recaudación), facturas (integración Siigo), eventos y colecciones de eventos (con ventas/pagos), asistencia, equipos/voluntariado, red de iglesias (iglesias, distritos, responsables de iglesia), seguimiento pastoral, agenda pastoral/citas (appointments), cursos y formación (schools-training), servicios (services), inventario, generador de códigos QR, noticias, plantillas de comunicación, notificaciones, roles y permisos, calendario, backups, logs de auditoría, exportaciones/importaciones, gestor de almacenamiento.

Restricción técnica confirmada: toda persistencia vive en Laravel; Next.js solo repagina, autentica sesión y renderiza UI (ver CLAUDE.md).

Pendiente por confirmar: si todos los módulos listados están activos en producción para todos los clientes o si algunos son configurables/opcionales por tenant.

## Compromisos de Marca

El nombre "GraceOS" es definitivo. No hay logotipo, paleta de marca ni guía de voz confirmados todavía — quedan como decisión abierta para trabajo visual futuro.

## Evidencia Disponible

No hay testimonios, casos de estudio, prensa ni datos de clientes reales confirmados en el proyecto. Cualquier trabajo futuro no debe inventar evidencia de este tipo; debe tratarse como ausente hasta que se aporte contenido real.

## Principios del Producto

1. Cada iglesia cliente opera de forma aislada (multi-tenant) — el diseño de datos y permisos debe sostener esa separación sin fricción visible para el usuario administrativo.
2. Cumplimiento fiscal y facturación local (Siigo) es diferenciador de producto, no un detalle secundario — debe tratarse con la misma seriedad que los módulos "core" como miembros o finanzas.
3. El personal administrativo de la iglesia (no el feligrés) es el usuario real de esta interfaz — las decisiones de UX deben optimizar para uso operativo recurrente (tipo panel/dashboard), no para conversión o primera impresión pública.
4. El sistema reemplaza herramientas fragmentadas (hojas de cálculo, apps sueltas) por un flujo único — la coherencia entre módulos importa más que la personalización individual de cada uno.
