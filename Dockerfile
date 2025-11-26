# Dockerfile - Con migraciones en builder
FROM node:20-alpine AS base

RUN apk add --no-cache libc6-compat
WORKDIR /app
RUN corepack enable pnpm

# === STAGE 1: Dependencies ===
FROM base AS deps

COPY package.json pnpm-lock.yaml* .npmrc* ./
RUN pnpm install --frozen-lockfile

# === STAGE 2: Builder ===
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Variables de entorno para build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# DATABASE_URL para migraciones (debe ser la real en build-time)
ARG DATABASE_URL
ENV DATABASE_URL=${DATABASE_URL}

# Build la aplicación
RUN pnpm run build

# Ejecutar migraciones AQUÍ en el builder (donde tenemos todo el código fuente)
RUN if [ "$SKIP_DB_MIGRATE" != "1" ]; then \
  pnpm db:migrate || echo 'Migration failed or not needed'; \
  fi

# === STAGE 3: Runner ===
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copiar package.json
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/pnpm-lock.yaml ./pnpm-lock.yaml

# Instalar solo dependencias de producción + PM2
RUN pnpm install --prod --frozen-lockfile && \
  pnpm add -g pm2

# Copiar archivos construidos
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/next.config.ts ./next.config.ts

# Copiar archivos necesarios para el cron worker
COPY --from=builder --chown=nextjs:nodejs /app/scripts ./scripts
COPY --from=builder --chown=nextjs:nodejs /app/src ./src
COPY --from=builder --chown=nextjs:nodejs /app/tsconfig.json ./tsconfig.json

# Copiar configuración de PM2
COPY --chown=nextjs:nodejs ecosystem.config.js ./ecosystem.config.js

# Crear directorios necesarios
RUN mkdir -p /app/uploads /app/logs && chown nextjs:nodejs /app/uploads /app/logs

USER nextjs

EXPOSE 3000
ENV PORT=3000

# Iniciar ambos procesos con PM2
CMD ["pm2-runtime", "start", "ecosystem.config.js"]