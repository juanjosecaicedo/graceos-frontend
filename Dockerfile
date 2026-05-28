# Dockerfile optimizado para velocidad y tamaño
FROM node:22-alpine AS base

RUN apk add --no-cache libc6-compat tzdata
WORKDIR /app

# Configurar pnpm
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@10.30.3 --activate

# === STAGE 1: Dependencies ===
FROM base AS deps

# Copiar archivos de configuración para instalar dependencias
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml* .npmrc* ./

# Permitir builds de dependencias nativas
ENV PNPM_CONFIG_ONLY_BUILT_DEPENDENCIES_LIST=@prisma/client,prisma,bcrypt,better-sqlite3,bufferutil,core-js,esbuild,msgpackr-extract,sharp,sqlite3,unrs-resolver

# Usar cache mount para pnpm store (Acelera mucho la instalación si Coolify lo soporta)
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile

# === STAGE 2: Builder ===
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Variables de entorno para build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENV NODE_OPTIONS="--max-old-space-size=768"

# DATABASE_URL para migraciones
ARG DATABASE_URL
ENV DATABASE_URL=${DATABASE_URL}

# Permitir builds de dependencias nativas durante el build (esbuild lo necesita)
ENV PNPM_CONFIG_ONLY_BUILT_DEPENDENCIES_LIST=@prisma/client,prisma,bcrypt,better-sqlite3,bufferutil,core-js,esbuild,msgpackr-extract,sharp,sqlite3,unrs-resolver

# Usar cache mount para .next/cache (Acelera mucho Next.js build en despliegues sucesivos)
RUN --mount=type=cache,id=next_cache,target=/app/.next/cache \
    pnpm run build

# Ejecutar migraciones
RUN if [ "$SKIP_DB_MIGRATE" != "1" ]; then \
  pnpm db:migrate || echo 'Migration failed or not needed'; \
  fi

# Limpiar dependencias de desarrollo para el runner
RUN pnpm prune --prod

# === STAGE 3: Runner ===
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV TZ=America/Bogota
ENV PORT=3000

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copiar archivos necesarios para el runtime
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Copiar worker compilado
COPY --from=builder /app/dist ./dist

# Copiar configuración de PM2
COPY ecosystem.config.js ./ecosystem.config.js

# Crear directorios necesarios
RUN mkdir -p /app/uploads /app/logs && chown nextjs:nodejs /app/uploads /app/logs

USER nextjs

EXPOSE 3000

# Iniciar con PM2
CMD ["npx", "pm2-runtime", "start", "ecosystem.config.js"]