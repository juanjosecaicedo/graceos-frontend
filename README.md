# Administración Iglesia

Aplicación web para la administración de iglesias (miembros, inventario, eventos, roles/permisos, autenticación, etc.). Construida con Next.js 15, TypeScript, Tailwind y Drizzle ORM.

Fecha de última actualización del README: 2025-09-24

## Vista general

Este repositorio contiene una aplicación Next.js (App Router) con:
- Autenticación con JWT (cookies httpOnly) y middleware de protección de rutas
- UI con Tailwind CSS y componentes shadcn/ui (Radix UI)
- Persistencia con MySQL usando Drizzle ORM
- Redis opcional para cache/colas
- Mailpit para pruebas de correo en desarrollo

> Nota: Existe un documento específico para tablas y DataTable: ver `README-DataTable.md`.

## Tecnologías y stack

- Lenguaje: TypeScript (React 18)
- Framework: Next.js 15.3.3 (App Router)
- Estilos: Tailwind CSS + shadcn/ui + Radix UI
- ORM: Drizzle ORM (dialecto MySQL)
- Base de datos: MySQL 8 (Docker Compose)
- Cache/Mensajería: Redis (opcional, Docker Compose)
- Email dev: Mailpit (Docker Compose)
- Autenticación: JWT (jsonwebtoken, bcrypt)
- Gestión entorno: @t3-oss/env-nextjs + Zod
- Gestor de paquetes: pnpm

## Requisitos

- Node.js 18+
- pnpm (Corepack recomendado)
- Docker y Docker Compose (para entorno local con MySQL/Redis/Mailpit)

## Estructura del proyecto (parcial)

```
/ (raíz)
├── src/
│   ├── app/                  # App Router de Next.js (páginas y rutas API)
│   │   └── api/              # Rutas API (ej: /api/auth/login, /api/auth/logout, ...)
│   ├── components/           # Componentes reutilizables (incluye ui/)
│   ├── data/                 # Configuración de entorno (env/server.ts)
│   ├── drizzle/              # Esquemas y migraciones
│   │   ├── schema/           # Esquemas por entidad
│   │   └── migrations/       # Migraciones generadas por drizzle-kit
│   ├── lib/                  # Utilidades y lógica compartida
│   └── services/             # Servicios (p.ej., authService)
├── scripts/                  # Scripts utilitarios (setup, generador entidades, etc.)
├── docs/                     # Documentación adicional
├── public/                   # Assets públicos
├── middleware.ts             # Middleware de autenticación JWT
├── drizzle.config.ts         # Configuración de drizzle-kit
├── next.config.mjs           # Configuración Next.js
├── docker-compose.yml        # Servicios locales (MySQL, Redis, Mailpit)
├── Dockerfile                # Imagen de producción
├── env.example               # Variables de entorno de ejemplo
└── README-DataTable.md       # Guía específica de DataTable
```

## Variables de entorno

Ejemplo base en `env.example`. Las más relevantes:

- Base de datos (dos formas compatibles):
  - DATABASE_URL (opcional directa): mysql://USER:PASS@HOST:PORT/DB
  - O desglosadas (se compone automáticamente la URL):
    - DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT
- Autenticación:
  - JWT_SECRET
  - JWT_EXPIRES_IN (ej.: "24h")
  - AUTH_COOKIE_DOMAIN (opcional, dominio de la cookie en prod)
- Correo (dev con Mailpit):
  - MAIL_HOST=mailpit, MAIL_PORT=1025, MAIL_ENCRYPTION=null
- Redis (opcional):
  - REDIS_URL=redis://redis:6379 (si todo corre en Docker Compose)
  - Alternativa local: REDIS_HOST, REDIS_PORT
  - USE_DOCKER_NETWORK=true (solo si app y redis están en la misma red de compose)
  - REDIS_DEBUG=true (opcional para diagnóstico)

> La validación y composición de `DATABASE_URL` se realiza en `src/data/env/server.ts` usando @t3-oss/env-nextjs.

## Puertos y servicios (Docker Compose)

- MySQL: 3306 (expuesto como ${DB_PORT:-3306})
- Redis: 6379 (expuesto como ${REDIS_PORT:-6379})
- Mailpit: interfaz 8025, SMTP 1025

## Instalación y ejecución

1) Clonar e instalar dependencias

- pnpm install

2) Copiar variables de entorno

- cp env.example .env
- Edita .env con tus credenciales locales

3) Levantar servicios de desarrollo (opcional pero recomendado)

- docker-compose up -d

4) Preparar base de datos (migraciones)

- pnpm db:push            # Aplica el esquema a la BD definida en drizzle.config.ts
- pnpm db:studio          # (opcional) Abre Drizzle Studio

5) Datos iniciales (opcional)

- pnpm setup              # Crea rol ADMINISTRADOR y usuario admin por defecto

6) Ejecutar en desarrollo

- pnpm dev                # Inicia Next.js con Turbopack en http://localhost:3000

7) Build y producción (local)

- pnpm build
- pnpm start              # Sirve el build en producción

## Scripts disponibles

Desde package.json:

- dev: next dev --turbopack
- build: next build
- start: next start
- lint: next lint
- db:push: drizzle-kit push
- db:generate: drizzle-kit generate
- db:migrate: drizzle-kit migrate
- db:studio: drizzle-kit studio
- setup: dotenv -e .env -- npx tsx scripts/setup.ts
- generate:entity: node scripts/generate-entity.js

Scripts adicionales documentados en `scripts/README.md`:
- scripts/setup.ts: inicializa rol ADMINISTRADOR, permisos y usuario admin
- scripts/generate-entity.js: genera schema/repositorio/servicio para una entidad
- scripts/docker-start.sh, scripts/reset-db.sh, scripts/test-login.ts

## Puntos de entrada

- App Router: `src/app` (páginas y rutas API bajo `src/app/api/**`)
- Middleware: `middleware.ts` (protección JWT de rutas)
- Configuración Drizzle: `drizzle.config.ts` (usa `env.DATABASE_URL` o compone desde DB_*)

## Base de datos y migraciones

- Configuración: `drizzle.config.ts` (dialecto mysql, schema en `src/drizzle/schema.ts`, migraciones en `src/drizzle/migrations`)
- Comandos: `pnpm db:generate`, `pnpm db:push`, `pnpm db:migrate`, `pnpm db:studio`
- Conexión: variables de entorno (ver sección Variables de entorno)

## Pruebas

Actualmente no hay configuración de pruebas (Jest/Vitest) ni scripts `pnpm test` en package.json.

TODO:
- Definir framework de pruebas (Jest + React Testing Library o Vitest)
- Añadir configuración (jest.config, setupTests, etc.)
- Crear carpeta `src/__tests__/` y scripts `test`, `test:watch`, `test:coverage`

## Despliegue con Docker

La imagen de producción se construye con el Dockerfile multietapa.

- Construir imagen: docker build -t administracion-iglesia .
- Ejecutar contenedor: docker run -p 3000:3000 --env-file .env administracion-iglesia

Notas:
- El Dockerfile usa pnpm y copia el build de `.next`.
- Servicios externos (MySQL/Redis) deben estar accesibles desde el contenedor. Ajusta `DATABASE_URL`/DB_* y `AUTH_COOKIE_DOMAIN` en `.env`.

## Notas y documentación adicional

- DataTable: ver `README-DataTable.md` en la raíz del proyecto
- Scripts: ver `scripts/README.md`
- Guía para agregar entidades: ver `docs/ADDING_NEW_ENTITIES.md` (si aplica)

## Licencia

No se encontró un archivo LICENSE en el repositorio.

TODO: Agregar licencia (por ejemplo, MIT) o indicar términos de uso.

## Notas heredadas (verificar)

El README anterior incluía referencias a un despliegue en Vercel y a v0.dev:
- Vercel: https://vercel.com/juanjosecaicedos-projects/v0-iglesia-administracion-web
- v0.dev: https://v0.dev/chat/projects/wJQXMfh1Kyj

TODO: Confirmar si estos enlaces siguen vigentes y si el proyecto continúa sincronizado con v0.dev para mantener o retirar estas referencias.
