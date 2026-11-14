# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Usuarios principales:** Pastores y equipo administrativo de iglesias y redes de células.
  - *Situación:* Gestión diaria y semanal de la congregación desde oficinas eclesiásticas o dispositivos de escritorio.
  - *Trabajo a realizar:* Administrar miembros y visitantes, organizar redes celulares y ministerios, registrar y conciliar finanzas, planificar eventos y servicios, y coordinar el seguimiento pastoral.
- **Usuarios secundarios:**
  - *Líderes de células y ministerios:* Reporte de asistencia, acompañamiento pastoral y seguimiento espiritual de su grupo.
  - *Miembros y visitantes:* Autoservicio a través de portales públicos web para inscripción a eventos, solicitud de citas pastorales, registro de ausencias y registro de nuevos miembros.

## Product Purpose

GraceOS existe para profesionalizar, simplificar y centralizar la administración integral y el cuidado pastoral de iglesias y redes celulares contemporáneas. El éxito del producto se mide en visibilidad en tiempo real para el liderazgo, reducción de carga operativa en el equipo administrativo y retención efectiva de nuevos creyentes y visitantes.

## Positioning

Sistema integral de administración eclesial (ChMS) especializado en estructuras multisede y redes celulares, que unifica en una sola suite la gestión congregacional, el seguimiento espiritual y la administración financiera/facturación local (integración Siigo), junto con portales web públicos de autoservicio para miembros.

## Operating Context

- Flujos de trabajo semanales y mensuales vinculados a los servicios regulares de fin de semana y reuniones celulares intermedias.
- Puestos de trabajo de oficina pastoral, terminales de recepción o check-in con lectores QR para eventos y portales móviles para miembros.
- Integración con el sistema contable Siigo para facturación y reportes financieros normativos.
- Autenticación con NextAuth y consumo seguro de API mediante arquitectura proxy hacia un backend central en Laravel.

## Capabilities and Constraints

- **Capacidades clave:**
  - Directorio central de miembros y visitantes con ciclo de vida completo (datos demográficos, estado civil, sacramentos, historial).
  - Jerarquía eclesiástica multisede: iglesias madre, sedes filiales, distritos, pastores y líderes asignados.
  - Gestión celular y discipulado: registro de grupos, asistencia y seguimiento espiritual continuo.
  - Módulos operativos: finanzas (ingresos/egresos, donaciones, Siigo), inventario, ausencias y tareas pastorales.
  - Calendario, eventos y servicios con emisión de códigos QR y control de asistencia en vivo.
  - Portales públicos de autoservicio sin necesidad de credenciales administrativas.
  - Soporte de internacionalización bilingüe (Español / Inglés).
- **Restricciones técnicas:**
  - Arquitectura sin base de datos propia en Next.js: el frontend actúa como proxy hacia el backend Laravel (REST / JSON:API en snake_case).
  - Validación de formularios en cliente mediante Zod y React Hook Form.
  - Estricta separación modular con límite de 100 líneas por archivo de código en el frontend.
  - Toda etiqueta, mensaje o texto visible debe estar respaldado por claves de i18n en `src/lang/es.json` y `src/lang/en.json`.

## Brand Commitments

- **Nombre:** GraceOS.
- **Tono y voz:** Profesional, confiable, empático, sobrio y ordenado, alineado a la vocación de servicio ministerial y la excelencia administrativa.

## Evidence on Hand

- Código fuente completo con módulos e interfaces en `src/modules/` (`members`, `churches`, `events`, `finances`, `inventory`, `pastors`, `spiritual-tracking`, `appointments`, `absences`, etc.).
- Catálogo de permisos centralizado en `src/lib/permissions.ts` y tokens de traducción en `src/lang/es.json` y `src/lang/en.json`.
- Integración con Siigo como único conector de facturación documentado y activo.

## Product Principles

- **El cuidado pastoral y la precisión administrativa se potencian:** Las herramientas de seguimiento humano y discipulado son tratadas con la misma seriedad y detalle que los registros contables.
- **Claridad y escaneabilidad sobre saturación:** El liderazgo debe comprender el estado de su iglesia, finanzas y células en segundos mediante jerarquías visuales limpias.
- **Autoservicio ágil y sin barreras:** Los puntos de contacto con los miembros (inscripciones, citas, registro) deben ser inmediatos y responsivos en cualquier dispositivo.
- **Escalabilidad multisede natural:** La experiencia de uso se mantiene uniforme y coherente tanto en una iglesia local independiente como en redes con decenas de sedes y células.

## Accessibility & Inclusion

- Estándar de accesibilidad WCAG AA en interfaces web de escritorio y móviles.
- Navegación asistida por teclado y semántica de componentes accesibles mediante primitivas de Radix UI.
- Localización y formatos de fecha/moneda adaptados a Latinoamérica y mercados de habla hispana e inglesa.
