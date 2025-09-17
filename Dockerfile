# Dockerfile - Sin standalone build
FROM node:20-alpine AS base

# Instalar dependencias del sistema
RUN apk add --no-cache libc6-compat

#WORKDIR /app

# Habilitar pnpm
RUN corepack enable pnpm

# === STAGE 1: Dependencies ===
FROM base AS deps

# Copiar archivos de dependencias
COPY package.json pnpm-lock.yaml* .npmrc* ./

# Instalar dependencias
RUN pnpm install --frozen-lockfile

# === STAGE 2: Builder ===
FROM base AS builder

# Copiar dependencias del stage anterior
#COPY --from=deps /app/node_modules ./node_modules

# Copiar código fuente y configuración
COPY . .

# Variables de entorno para build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Variables placeholder para build (no usadas en runtime)
ENV DB_HOST=placeholder
ENV DB_USER=placeholder
ENV DB_PASSWORD=placeholder
ENV DB_ROOT_PASSWORD=placeholder
ENV DB_NAME=placeholder
ENV DB_PORT=3306
ENV JWT_SECRET=placeholder-jwt-secret-for-build-only-minimum-32-characters-long
ENV JWT_EXPIRES_IN=24h
ENV REDIS_URL=redis://placeholder:6379
ENV NEXTAUTH_URL=http://localhost:3000
ENV NEXT_PUBLIC_APP_URL=http://localhost:3000

# Crear tablas
# RUN pnpm run db:push

# Build la aplicación
RUN pnpm run build

# === STAGE 3: Runner ===
FROM base AS runner

#WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Crear usuario no-root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copiar package.json y pnpm-lock.yaml
#COPY --from=builder /app/package.json ./package.json
#COPY --from=builder /app/pnpm-lock.yaml ./pnpm-lock.yaml

# Instalar solo dependencias de producción
RUN pnpm install --prod --frozen-lockfile

# Copiar archivos construidos
#COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
#COPY --from=builder --chown=nextjs:nodejs /app/public ./public
#COPY --from=builder --chown=nextjs:nodejs /app/next.config.mjs ./next.config.mjs

# Crear directorio de uploads
#RUN mkdir -p /app/uploads && chown nextjs:nodejs /app/uploads
RUN mkdir -p /uploads && chown nextjs:nodejs /uploads

USER nextjs

EXPOSE 3000

ENV PORT=3000

CMD ["pnpm", "start"]