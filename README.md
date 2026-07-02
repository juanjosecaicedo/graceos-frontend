# GraceOS Frontend - Sistema de Administración de Iglesia

Frontend moderno y de alto rendimiento para el **Sistema de Administración de Iglesia**, desarrollado con Next.js 16 y React 19. Este cliente se conecta de forma segura a una API backend construida en Laravel para gestionar todas las operaciones de la iglesia.

---

## Características Principales

El frontend proporciona una interfaz intuitiva y reactiva con las siguientes funcionalidades:

### 👥 Gestión de Miembros y Visitantes
*   Registro y visualización detallada de miembros y visitantes.
*   Seguimiento de crecimiento espiritual e historial ministerial.
*   Gestión de habilidades, disponibilidad, empleados y contactos de emergencia.

### 💰 Módulos Financieros
*   Registro estructurado de ingresos, gastos y categorías correspondientes.
*   Gestión de facturas (*invoices*), donaciones y campañas.
*   Estadísticas avanzadas y visualización gráfica del estado financiero.

### 📅 Eventos y Asistencia
*   Planificación de eventos integrando calendarios interactivos.
*   Gestión y control de asistencia con estados parametrizables (presente, ausente, tarde).

### 🤝 Equipos y Ministerios
*   Organización de equipos y roles ministeriales.
*   Control de voluntariado y asignación de actividades.

### ⛪ Red de Iglesias
*   Gestión multi-iglesia (células, distritos y sedes principales).
*   Asignación de líderes y responsables con indicadores en tiempo real.

### 📱 Generador de Códigos QR
*   Generación personalizada de códigos QR (colores, marcos, logotipos y gradientes) para control de asistencia y enlaces rápidos.

### 📰 Gestión de Contenidos y Comunicación
*   Blog, biblioteca de recursos, administración de noticias y plantillas de comunicación dinámicas.

---

## Stack Tecnológico

### Frontend Core
*   **Next.js 16.0.10 (Turbopack)** - Framework React con App Router para renderizado ágil y desarrollo ultra rápido.
*   **React 19.2.3** - Biblioteca de UI más reciente.
*   **TypeScript 6** - Tipado estático estricto.

### Gestión de Estado y Datos
*   **TanStack Query (React Query) v5** - Sincronización y manejo del estado del servidor.
*   **Axios** - Cliente HTTP principal con interceptores de autorización.
*   **React Hook Form & Zod** - Control y validación rigurosa de formularios.

### Componentes de UI y Experiencia de Usuario
*   **Radix UI & Tailwind CSS v3** - Estructuración visual moderna y responsive.
*   **TanStack Table v8** - Gestión de tablas con filtros avanzados y ordenamiento.
*   **Schedule-X** - Calendario interactivo integrado para eventos.
*   **Lexical Editor** - Editor de texto enriquecido moderno de alto rendimiento.
*   **Sonner** - Notificaciones tipo toast dinámicas.

### Autenticación
*   **NextAuth.js v5 (Beta 31)** - Sistema robusto de sesión basado en proveedor de credenciales con flujos JWT enlazados al backend Laravel.

---

## Estructura del Proyecto

El código fuente está estructurado de la siguiente manera:

```text
src/
├── app/                  # Rutas principales de Next.js (App Router)
│   ├── [locale]/         # Rutas internacionalizadas (Dashboard, Login, etc.)
│   └── api/              # Endpoints locales de Next.js que actúan como proxy
├── components/           # Componentes de interfaz de usuario reutilizables
│   ├── ui/               # Componentes base (Botones, inputs, modales de Radix)
│   └── ...               # Componentes de negocio (gráficos, sidebar, etc.)
├── config/               # Configuración global (i18n, navegación, etc.)
├── context/              # Contextos de React
├── hooks/                # Hooks personalizados (consultas y estados)
├── lang/                 # Diccionarios de traducción (es, en, etc.)
├── lib/                  # Utilidades y configuración de clientes de API
│   ├── api.ts            # Cliente Axios configurado para la API de Laravel
│   ├── api-client.ts     # Helpers de peticiones y envoltorios
│   ├── permissions.ts    # Control de acceso y validación de permisos
│   └── validations.ts    # Esquemas Zod compartidos
├── modules/              # Lógica de módulos del negocio
├── proxy.ts              # Lógica de middleware para redirecciones y validaciones
└── types/                # Declaraciones de tipos TypeScript
```

---

## Instalación y Configuración

### Prerrequisitos
*   **Node.js 18+**
*   **pnpm** (recomendado)

### Pasos

1.  **Clonar el repositorio:**
    ```bash
    git clone https://github.com/juanjosecaicedo/administracion-iglesia.git
    cd administracion-iglesia
    ```

2.  **Instalar dependencias:**
    ```bash
    pnpm install
    ```

3.  **Configurar las variables de entorno:**
    Crea un archivo `.env` en la raíz del proyecto basándote en `env.example`:
    ```env
    # Autenticación (NextAuth)
    AUTH_SECRET="tu-secreto-de-autenticacion-super-seguro"
    AUTH_TRUST_HOST=true
    AUTH_URL="http://localhost:3000"

    # API Backend Laravel
    NEXT_PUBLIC_LARAVEL_API_URL="http://localhost/api/v1"
    NEXT_PUBLIC_API_KEY=""
    ```

4.  **Iniciar el servidor de desarrollo:**
    ```bash
    pnpm dev
    ```

5.  **Abrir en el navegador:**
    Accede a [http://localhost:3000](http://localhost:3000).

---

## Scripts Disponibles

*   `pnpm dev`: Inicia el servidor de desarrollo utilizando Turbopack.
*   `pnpm build`: Compila la aplicación optimizándola para producción.
*   `pnpm start`: Inicia el servidor de Next.js en producción.
*   `pnpm lint`: Ejecuta el análisis de código con ESLint.