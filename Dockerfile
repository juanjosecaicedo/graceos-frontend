# Dockerfile - Optimizado para pnpm
FROM node:20-alpine AS base

# Instalar dependencias del sistema
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Habilitar pnpm globalmente
RUN corepack enable pnpm

# === STAGE 1: Dependencies ===
FROM base AS deps

# Copiar archivos de dependencias
COPY package.json pnpm-lock.yaml .npmrc* ./

# Instalar dependencias de producción
RUN pnpm install --prod --frozen-lockfile

# === STAGE 2: Builder ===
FROM base AS builder

WORKDIR /app

# Copiar archivos de dependencias
COPY package.json pnpm-lock.yaml .npmrc* ./

# Instalar todas las dependencias (incluyendo devDependencies para el build)
RUN pnpm install --frozen-lockfile

# Copiar código fuente
COPY . .

# Variables de entorno para build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENV SKIP_DB_PUSH=true

# Build la aplicación
RUN pnpm run build

# === STAGE 3: Runner ===
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Crear usuario no-root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copiar archivos de configuración
COPY package.json pnpm-lock.yaml .npmrc* ./

# Instalar solo dependencias de producción
RUN pnpm install --prod --frozen-lockfile && pnpm store prune

# Copiar archivos construidos con permisos correctos
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/next.config.mjs ./next.config.mjs

# Copiar scripts con permisos correctos
COPY --from=builder --chown=nextjs:nodejs /app/scripts ./scripts

# Crear directorios necesarios con permisos correctos
RUN mkdir -p /app/uploads /app/logs && \
    chown -R nextjs:nodejs /app/uploads /app/logs

# Dar permisos de ejecución al script de inicio
RUN chmod +x ./scripts/docker-start.sh

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Usar el script de inicio personalizado
CMD ["./scripts/docker-start.sh"]