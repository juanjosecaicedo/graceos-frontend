# Sistema de Administración de Iglesia

*Automatically synced with your [v0.dev](https://v0.dev) deployments*

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/juanjosecaicedos-projects/v0-iglesia-administracion-web)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.dev-black?style=for-the-badge)](https://v0.dev/chat/projects/wJQXMfh1Kyj)

## Descripción

**Sistema de Administración de Iglesia** es una aplicación web completa y moderna diseñada para gestionar todas las operaciones de una iglesia, desde la administración de miembros hasta el control financiero, eventos, equipos ministeriales y actividades pastorales.

Este sistema proporciona herramientas digitales integrales para facilitar la organización, el seguimiento y la comunicación dentro de una comunidad eclesiástica, permitiendo a líderes y administradores tomar decisiones informadas basadas en datos y análisis en tiempo real.

## Características Principales

### 👥 Gestión de Miembros
- Registro completo de miembros con información personal detallada
- Seguimiento del nivel espiritual (nuevo creyente, creciendo, maduro, líder)
- Historial de ministerios y equipos
- Gestión de habilidades y disponibilidad
- Información de empleados y contactos de emergencia
- Sistema de transferencia de miembros

### 💰 Administración Financiera
- Registro de ingresos y gastos con categorización
- Reportes financieros y gráficos analíticos
- Seguimiento de donaciones
- Monitoreo de presupuesto
- Asociación de transacciones con eventos y miembros

### 📅 Gestión de Eventos
- Creación y programación de eventos
- Asignación de organizadores
- Control de capacidad
- Tipos de eventos personalizables
- Integración con seguimiento de asistencia

### 📊 Control de Asistencia
- Registro de asistencia por evento
- Estados de asistencia (presente, ausente, tarde)
- Análisis y gráficos de asistencia
- Datos históricos de participación

### 🤝 Equipos y Ministerios
- Creación y gestión de equipos/ministerios
- Asignación de líderes y miembros
- Categorización de equipos
- Límites de capacidad configurables
- Historial de participación en equipos

### ⛪ Red de Iglesias
- Soporte para múltiples iglesias y células
- Gestión de datos de cada iglesia (dirección, contacto, horarios)
- Asignación de responsables/líderes
- Seguimiento de estado (activa, en desarrollo, inactiva)
- Contador de miembros por iglesia

### 🙏 Funciones Pastorales
- Agenda pastoral
- Seguimiento espiritual de miembros
- Métricas de crecimiento espiritual
- Registro de consejería pastoral

### 🤲 Sistema de Voluntariado
- Publicación de oportunidades de voluntariado
- Seguimiento de estado (abierto, cerrado)
- Asignación de coordinadores
- Gestión de rangos de fechas

### 📱 Generador de Códigos QR
- Creación avanzada de códigos QR con personalización:
  - Múltiples tipos (URL, texto, email, teléfono, WiFi, vCard, evento)
  - Tamaños personalizados y niveles de corrección de errores
  - Superposición de logos/imágenes
  - Personalización de colores
  - Efectos de gradiente
  - Decoración de marcos
  - Estilos de esquinas
- Seguimiento de escaneos y estadísticas
- Sistema de categorías y etiquetas
- Gestión de expiración

### 📰 Gestión de Contenidos
- Administración de noticias
- Publicaciones y blog
- Seguimiento de conferencias
- Biblioteca de recursos
- Gestión de videos

### 📈 Dashboard y Análisis
- Gráficos de crecimiento de miembros
- Reportes financieros (ingresos vs gastos, desglose de donaciones)
- Análisis de asistencia
- Estadísticas de eventos
- Distribución de actividad semanal
- Feed de actividad reciente
- Botones de acción rápida
- Tarjeta de información de usuario con rol

### 👤 Gestión de Usuarios
- Creación y administración de cuentas de usuario
- Sistema de roles y permisos granular:
  - **Admin**: Permisos completos
  - **Pastor**: Permisos enfocados en actividades pastorales
  - **Líder de Alabanza**: Acceso a eventos/equipos/miembros
  - **Miembro**: Acceso de solo lectura
  - **Visitante**: Acceso limitado de solo lectura
- Gestión de estados de usuario (activo, pendiente, inactivo)

### 🔔 Notificaciones
- Centro de notificaciones
- Notificaciones toast para feedback del usuario

### ⚙️ Configuración
- Configuraciones del sistema
- Gestión de perfil de usuario
- Ajustes de apariencia (modo oscuro/claro)

## Stack Tecnológico

### Frontend
- **Next.js 14.2.16** - Framework de React con App Router
- **React 18** - Biblioteca de UI
- **TypeScript** - Desarrollo con seguridad de tipos
- **Tailwind CSS 3.4.17** - Framework CSS utility-first
- **Radix UI** - Componentes UI headless (biblioteca extensa)
- **Recharts** - Biblioteca de visualización de datos
- **Lucide React** - Biblioteca de iconos
- **React Hook Form** - Gestión de estado de formularios
- **Zod** - Validación de esquemas
- **Sonner** - Notificaciones toast
- **Next Themes** - Soporte de modo oscuro/claro

### Backend
- **Node.js con Next.js API Routes** - Endpoints de API
- **JWT (jose)** - Tokens de autenticación
- **bcryptjs** - Hashing de contraseñas
- **Drizzle ORM** - ORM de base de datos con seguridad de tipos
- **Drizzle Kit** - Migraciones de base de datos

### Base de Datos
- **MySQL 8.0** - Base de datos principal
- **PostgreSQL** - Soporte vía Drizzle
- Múltiples adaptadores disponibles (Vercel Postgres, Neon, PlanetScale, LibSQL)

### DevOps y Despliegue
- **Vercel** - Hosting y despliegue
- **Docker Compose** - Configuración de base de datos local
- **pnpm** - Gestor de paquetes

## Estructura del Proyecto

```
/
├── app/                          # Directorio de Next.js
│   ├── (auth)/                   # Rutas de autenticación
│   ├── (dashboard)/              # Rutas protegidas del dashboard
│   │   ├── attendance/           # Seguimiento de asistencia
│   │   ├── churches/             # Gestión de red de iglesias
│   │   ├── church-responsibles/  # Gestión de líderes
│   │   ├── conferences/          # Gestión de conferencias
│   │   ├── dashboard/            # Dashboard principal
│   │   ├── events/               # Gestión de eventos
│   │   ├── finances/             # Control financiero
│   │   ├── inventory/            # Gestión de inventario
│   │   ├── library/              # Biblioteca de recursos
│   │   ├── members/              # Gestión de miembros
│   │   ├── news/                 # Gestión de noticias
│   │   ├── notifications/        # Centro de notificaciones
│   │   ├── pastoral-agenda/      # Agenda pastoral
│   │   ├── posts/                # Publicaciones/blog
│   │   ├── profile/              # Perfil de usuario
│   │   ├── qr-generator/         # Generador de QR
│   │   ├── roles/                # Gestión de roles
│   │   ├── settings/             # Configuración del sistema
│   │   ├── spiritual-tracking/   # Seguimiento espiritual
│   │   ├── teams/                # Gestión de equipos
│   │   ├── users/                # Gestión de usuarios
│   │   └── volunteering/         # Oportunidades de voluntariado
│   └── api/                      # API RESTful
├── lib/
│   ├── db/
│   │   ├── schema.ts             # Esquema de base de datos
│   │   ├── schemas/              # Esquemas de tablas individuales
│   │   ├── connection.ts         # Conexión a base de datos
│   │   └── migrations/           # Migraciones de base de datos
│   ├── auth-context.tsx          # Contexto de autenticación
│   ├── server-auth.ts            # Utilidades de auth del servidor
│   ├── api-utils.ts              # Funciones helper de API
│   └── validations.ts            # Esquemas Zod
├── components/
│   ├── ui/                       # Componentes Radix UI
│   ├── auth/                     # Componentes de autenticación
│   ├── charts/                   # Componentes de gráficos
│   ├── app-sidebar.tsx           # Barra lateral de navegación
│   ├── notification-center.tsx   # Centro de notificaciones
│   └── theme-provider.tsx        # Gestión de temas
├── hooks/                        # Custom React hooks
├── middleware.ts                 # Middleware de Next.js (auth, permisos)
├── docker-compose.yml            # Configuración Docker para MySQL
├── drizzle.config.ts             # Configuración de Drizzle ORM
└── tailwind.config.ts            # Configuración de Tailwind CSS
```

## Instalación y Configuración

### Prerrequisitos

- Node.js 18+ instalado
- pnpm (o npm/yarn)
- MySQL 8.0 (o Docker para desarrollo local)

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/juanjosecaicedo/administracion-iglesia.git
   cd administracion-iglesia
   ```

2. **Instalar dependencias**
   ```bash
   pnpm install
   ```

3. **Configurar variables de entorno**

   Crear un archivo `.env.local` en la raíz del proyecto:
   ```env
   # Base de datos
   DATABASE_URL="mysql://usuario:password@localhost:3306/iglesia_db"

   # JWT Secret
   JWT_SECRET="tu-secreto-jwt-muy-seguro"

   # Next.js
   NEXT_PUBLIC_API_URL="http://localhost:3000"
   ```

4. **Iniciar base de datos local (con Docker)**
   ```bash
   docker-compose up -d
   ```

5. **Ejecutar migraciones de base de datos**
   ```bash
   pnpm drizzle-kit push:mysql
   ```

6. **Iniciar el servidor de desarrollo**
   ```bash
   pnpm dev
   ```

7. **Abrir en el navegador**
   ```
   http://localhost:3000
   ```

## Scripts Disponibles

```bash
pnpm dev          # Inicia el servidor de desarrollo
pnpm build        # Construye la aplicación para producción
pnpm start        # Inicia el servidor de producción
pnpm lint         # Ejecuta el linter
```

## Base de Datos

El sistema utiliza un esquema relacional completo con las siguientes tablas principales:

- **users** - Cuentas de usuario del sistema
- **roles** - Definiciones de roles con permisos
- **members** - Datos de miembros de la iglesia
- **memberTeamHistory** - Historial de relaciones miembro-equipo
- **memberMinistries** - Asignaciones de ministerios de miembros
- **events** - Eventos y servicios
- **finances** - Transacciones financieras
- **teams** - Equipos/ministerios
- **volunteers** - Oportunidades de voluntariado
- **attendance** - Registros de asistencia a eventos
- **churches** - Datos de red de iglesias
- **churchResponsibles** - Información de líderes de iglesia
- **qrCodes** - Configuraciones y seguimiento de códigos QR

## API

El sistema proporciona endpoints RESTful para:
- Autenticación (login, logout, sesión)
- Operaciones CRUD de miembros
- Gestión de usuarios
- Gestión de roles
- Gestión de iglesias
- Generación y seguimiento de códigos QR
- Equipos de membresía

Todos los endpoints están protegidos por middleware que valida tokens JWT y verifica permisos de usuario según el rol.

## Características de Seguridad

- Autenticación basada en JWT
- Hashing de contraseñas con bcryptjs
- Control de acceso basado en roles (RBAC)
- Middleware de protección de rutas
- Validación de esquemas con Zod
- Sanitización de entradas

## Deployment

### Vercel (Recomendado)

El proyecto está configurado para despliegue automático en Vercel:

1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno en Vercel
3. El despliegue se realizará automáticamente con cada push

**[Ver proyecto en Vercel](https://vercel.com/juanjosecaicedos-projects/v0-iglesia-administracion-web)**

### Continuar construyendo en v0.dev

**[https://v0.dev/chat/projects/wJQXMfh1Kyj](https://v0.dev/chat/projects/wJQXMfh1Kyj)**

## Características Adicionales

- **Multilenguaje**: Construido en español con soporte para internacionalización
- **Modo Oscuro/Claro**: Soporte completo para temas
- **Diseño Responsivo**: UI optimizada para móviles
- **Acceso Basado en Permisos**: Control granular sobre funcionalidades
- **Type-Safe**: Implementación completa en TypeScript
- **UI Moderna**: Construida con componentes Radix UI y Tailwind CSS
- **Visualización de Datos**: Gráficos interactivos con Recharts
- **Validación de Formularios**: Validación de esquemas con Zod

## Licencia

Este proyecto es privado y confidencial. Todos los derechos reservados.

## Soporte

Para preguntas o soporte, contacta al equipo de desarrollo.

---

Desarrollado con ❤️ para la gestión eficiente de comunidades eclesiásticas
