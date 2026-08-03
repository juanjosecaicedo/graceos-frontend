---
name: GraceOS
description: Panel administrativo confiable y sobrio para la gestión integral de redes de iglesias.
colors:
  primary: "#378321"
  primary-foreground: "#fafafa"
  secondary: "#f5f5f5"
  secondary-foreground: "#378321"
  muted-foreground: "#737373"
  border: "#e5e5e5"
  background: "#ffffff"
  foreground: "#0a0a0a"
  destructive: "#ef4444"
  success: "#10b981"
  warning: "#eab308"
  info: "#8b5cf6"
  sidebar-focus-ring: "#3b82f6"
  chart-terracotta: "#e76e50"
  chart-teal: "#2a9d90"
  chart-navy: "#274754"
  chart-gold: "#e8c468"
  chart-amber: "#f4a462"
typography:
  display:
    fontFamily: "Inter Variable, Inter, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Inter Variable, Inter, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1
  body:
    fontFamily: "Inter Variable, Inter, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Inter Variable, Inter, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.primary}"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  badge-default:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  card:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: "24px"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
---

# Design System: GraceOS

## Overview

**Creative North Star: "El Tablero de Confianza"**

GraceOS es la herramienta con la que el personal administrativo de una iglesia —pastores, líderes, tesoreros, secretarios— dirige toda la operación de su organización. No es una superficie de persuasión ni de exhibición: es un panel de trabajo diario, y su credibilidad visual es directamente credibilidad operativa. Cada decisión de diseño sirve a esa confianza: jerarquía clara, superficies planas separadas por bordes finos en vez de sombras dramáticas, un único acento cromático (verde) reservado para lo que realmente requiere atención o acción, y una tipografía —Inter— que no compite nunca con los datos que muestra.

La superficie es deliberadamente sobria. No hay imaginería decorativa, no hay gradientes expresivos, no hay motion elaborado: el sistema gasta su presupuesto visual en legibilidad, densidad de información correcta para tablas y formularios administrativos, y en pequeños detalles de marca (el verde del acento, el borde izquierdo de navegación activa) que dan personalidad sin sacrificar seriedad institucional.

**Key Characteristics:**
- Un solo acento cromático (verde institucional) usado con disciplina, nunca decorativo.
- Superficies planas por defecto; la sombra es la excepción, no la norma.
- Tipografía única (Inter) en toda la interfaz — cero fricción de lectura entre módulos.
- Bordes finos como separador primario de superficies, por delante de la sombra.
- Estado activo señalado con un borde de acento, no con relleno de color.

## Colors

Paleta de baja saturación, dominada por neutros, con el verde como único acento reservado a acciones primarias y estado activo.

### Primary
- **Verde Bosque Confiable** (#378321): color de marca. Aparece en botones de acción primaria, enlaces, foco de campos, el indicador de selección de texto, y el borde izquierdo que marca el ítem de navegación activo en el sidebar. Su escasez es intencional.

### Neutral
- **Blanco Superficie** (#ffffff): fondo base de la aplicación y de cards.
- **Negro Casi Puro** (#0a0a0a): texto principal (`foreground`).
- **Gris Secundario** (#f5f5f5): fondo de elementos secundarios/muted (`secondary`, `muted`, `accent`) — badges secundarios, hover sutil, fondos de sección.
- **Gris Texto Apagado** (#737373): texto secundario/descripciones (`muted-foreground`).
- **Gris Borde** (#e5e5e5): borde estándar de inputs, cards, separadores de tabla.

### Estado (semánticos)
- **Rojo Destructivo** (#ef4444): eliminar, errores de validación, acciones irreversibles.
- **Verde Éxito** (#10b981): confirmaciones, estados "completado"/"pagado".
- **Ámbar Advertencia** (#eab308): estados de alerta no bloqueante (pendiente, por vencer).
- **Violeta Información** (#8b5cf6): mensajes informativos neutros.

### Datos (charts)
- **Terracota** (#e76e50), **Verde Azulado** (#2a9d90), **Azul Marino** (#274754), **Dorado** (#e8c468), **Naranja Suave** (#f4a462): paleta categórica de 5 colores para gráficas y estadísticas. Deliberadamente independiente del verde de marca para que las series de datos no se confundan con el acento de acción.

### Named Rules
**La Regla del Acento Único.** El verde de marca se reserva para: acción primaria, foco de formulario, y el borde de navegación activa. No se usa como color de fondo decorativo ni para jerarquizar contenido no-accionable.

## Typography

**Display/Body/Label Font:** Inter Variable (fallback: Inter, sans-serif) — una sola familia tipográfica en todo el sistema.

**Character:** Una tipografía neutra y altamente legible a tamaños pequeños, elegida para densidad de datos (tablas, formularios) antes que para expresión editorial. No hay una segunda familia para titulares: la jerarquía se construye con peso y tamaño, no con contraste de fuentes.

### Hierarchy
- **Display** (700, 1.875rem/30px, tracking -0.015em): título de página (`<h1>` de `LayoutPage`), un uso por vista.
- **Title** (600, 1rem/16px): títulos de card, encabezados de sección.
- **Body** (400, 0.875rem/14px): texto de tabla, formularios, contenido general — el tamaño dominante de la interfaz.
- **Label** (500, 0.75rem/12px): badges, etiquetas de formulario, texto auxiliar de sidebar.

### Named Rules
**La Regla de la Familia Única.** Ninguna vista introduce una segunda tipografía. La jerarquía nace de peso (400/500/600/700) y tamaño, nunca de mezclar fuentes.

## Layout

El sistema usa un shell de aplicación fijo: sidebar colapsable (16rem expandido / 3rem solo-ícono) + área de contenido con `LayoutPage`, que estandariza cabecera de página (título, descripción, botón de volver opcional, toolbar de acciones) seguida del contenido, todo dentro de `space-y-6` (24px de ritmo vertical entre bloques). El sidebar colapsa en un `Sheet` (drawer) en móvil.

Los listados usan `data-table` (TanStack Table) dentro de un contenedor `Card` con borde y esquinas redondeadas (`rounded-xl`), con scroll horizontal propio (`overflow-x-auto`) para no romper el layout en pantallas angostas. La densidad de tabla es compacta: celdas con `p-2`, filas de encabezado de 44px (`h-11`).

## Elevation & Depth

Sistema de elevación deliberadamente contenido: la mayoría de superficies son planas y se separan por borde (`border`), no por sombra. La sombra aparece solo en tres puntos, cada uno con un rol distinto — nunca como decoración ambiental.

### Shadow Vocabulary
- **Whisper** (`shadow-xs`): inputs y botones `outline` en reposo — una insinuación de profundidad, casi imperceptible.
- **Card** (`shadow-sm`): cards de contenido — suficiente para separarlas visualmente de un fondo gris cuando aplica, sin flotar.
- **Overlay** (`shadow-lg`): diálogos y modales — la única sombra "real" del sistema, reservada a contenido que se superpone al flujo normal.

### Named Rules
**La Regla de la Sombra Susurrada.** La sombra nunca es el separador primario de superficies; ese trabajo lo hace el borde. La sombra solo aparece para reforzar overlays o dar una insinuación mínima de foco.

## Shapes

Esquinas moderadamente redondeadas, consistentes con un producto administrativo serio pero no rígido. Tres escalones de radio conviven según el peso del componente: controles interactivos (botones, inputs, badges no-full) en `rounded-md` (6px); contenedores de mayor peso (cards, contenedor de tabla, diálogos) en `rounded-xl`/`rounded-lg` (12px/8px); badges y avatares en `rounded-full`. Los bordes son finos (1px, `#e5e5e5`) y omnipresentes como recurso principal de separación de superficies, coherentes con la Regla de la Sombra Susurrada.

## Components

### Buttons
- **Shape:** `rounded-md` (6px), altura estándar 36px (`h-9`; variantes `xs` 24px, `sm` 32px, `lg` 40px).
- **Primary:** fondo Verde Bosque Confiable, texto blanco (`primary-foreground`), `hover:bg-primary/90`.
- **Secondary:** fondo Gris Secundario, texto verde de marca.
- **Outline:** fondo transparente, borde 1px, `shadow-xs` en reposo, hover con fondo `accent`.
- **Ghost / Link:** sin fondo ni borde; ghost usa hover de fondo `accent`, link usa subrayado verde on hover.
- **Destructive / Ghost-destructive:** rojo (#ef4444) para acciones irreversibles, en variante sólida o ghost según peso visual necesario.
- **Focus:** anillo de 3px en `ring/50` + borde `ring` — mismo tratamiento en todos los variantes.

### Badges
- **Shape:** `rounded-full`, padding compacto (2px 8px), texto `label` (12px, 500).
- **Variants:** default (verde sólido), secondary (gris), destructive (rojo), outline (borde + texto, sin fondo), ghost.

### Cards / Containers
- **Corner Style:** `rounded-xl` (12px).
- **Background:** blanco (`card` = `background`), borde 1px gris.
- **Shadow Strategy:** `shadow-sm` (ver Elevation → Card).
- **Internal Padding:** `py-6` verticalmente, `px-6` en header/content/footer — bloques internos separados por `gap-6` (24px).

### Inputs / Fields
- **Style:** borde 1px (`input`), fondo transparente sobre blanco, `rounded-md`, `shadow-xs` en reposo, altura 36px.
- **Focus:** borde cambia a `ring` (verde) + anillo de 3px `ring/50` — mismo lenguaje que el foco de botones.
- **Error:** borde y anillo pasan a rojo (`aria-invalid`), sin cambiar forma ni tamaño.

### Navigation (Sidebar)
- **Style:** ancho 16rem expandido / 3rem colapsado (solo íconos); en móvil se convierte en `Sheet` (drawer).
- **Item por defecto:** sin fondo, texto neutro, ícono + label.
- **Item activo:** borde izquierdo de 2px en verde de marca + fondo `sidebar-accent` — nunca relleno completo de color, ver Regla del Borde Izquierdo.
- **Item hover/abierto (submenú):** fondo `sidebar-accent`.

### Data Table
- **Contenedor:** `Card` con fondo gris claro (`bg-gray-50` en claro / `accent` en oscuro) envolviendo una tabla interna en blanco/negro con borde y `rounded-xl`, más un wrapper interno `rounded-md` con `overflow-x-auto` para scroll horizontal contenido.
- **Encabezado:** fila de 44px, sin hover de fila en el header.
- **Celdas:** padding compacto `p-2`, orientadas a densidad de datos, no a aire visual.
- **Loading state:** `Skeleton` por celda, mismo grid que el contenido real (evita layout shift).

### Named Rules (navegación)
**La Regla del Borde Izquierdo.** El estado activo de navegación nunca se comunica con relleno sólido de color; se comunica con un borde izquierdo de acento (2px, verde) sobre un fondo sutil. Preserva la calma visual del sidebar incluso con muchos módulos activos a la vez.

## Do's and Don'ts

### Do:
- **Do** reservar el verde de marca (#378321) para acción primaria, foco de campo y el borde de navegación activa.
- **Do** separar superficies con borde de 1px (`#e5e5e5`) antes que recurrir a sombra.
- **Do** mantener Inter como única familia tipográfica; construir jerarquía con peso/tamaño.
- **Do** usar `rounded-md` (6px) en controles interactivos y `rounded-xl` (12px) en contenedores de mayor peso, sin mezclar radios dentro del mismo nivel de componente.
- **Do** marcar el ítem de navegación activo con borde izquierdo de acento, no con relleno de color.

### Don't:
- **Don't** introducir una segunda familia tipográfica para títulos o marca.
- **Don't** usar `shadow-lg` fuera de overlays (diálogos/modales); es la única sombra "real" del sistema.
- **Don't** usar el verde de marca como color de fondo decorativo en superficies grandes — su fuerza está en su escasez.
- **Don't** aflojar la densidad de las tablas administrativas (`p-2`, filas de 44px) en nombre de "más aire"; este es un panel operativo, no una landing page.
