# Dockerfile - Sin standalone build
FROM node:20-alpine AS base

# Instalar dependencias del sistema
RUN apk add --no-cache libc6-compat

WORKDIR /app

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
COPY --from=deps /app/node_modules ./node_modules

# Copiar código fuente y configuración
COPY . .

# Asegurar que exista la carpeta de migraciones drizzle en la imagen de builder
# Si las migraciones viven en src/drizzle, las copiamos a /app/drizzle
RUN mkdir -p /app/drizzle && if [ -d /app/src/drizzle ]; then cp -r /app/src/drizzle/* /app/drizzle/; fi

# Variables de entorno para build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Suministrar una DATABASE_URL segura por defecto para que la validación de env no falle en build
# Puede sobreescribirse con --build-arg DATABASE_URL=...
ARG DATABASE_URL="mysql://root:password@localhost:3306/church_administration"
ENV DATABASE_URL=${DATABASE_URL}

# Build la aplicación (prebuild respetará SKIP_DB_PUSH)
RUN pnpm run build

# === STAGE 3: Runner ===
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Crear usuario no-root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copiar package.json y pnpm-lock.yaml
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/pnpm-lock.yaml ./pnpm-lock.yaml

# Instalar solo dependencias de producción
RUN pnpm install --prod --frozen-lockfile

# Copiar archivos construidos
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/next.config.mjs ./next.config.mjs
# Copiar configuraciones y migraciones necesarias para drizzle
COPY --from=builder --chown=nextjs:nodejs /app/drizzle.config.ts ./drizzle.config.ts
COPY --from=builder --chown=nextjs:nodejs /app/drizzle ./drizzle

# Crear directorio de uploads
RUN mkdir -p /app/uploads && chown nextjs:nodejs /app/uploads

USER nextjs

EXPOSE 3000

ENV PORT=3000

#Start App
# Permitir saltar migraciones con SKIP_DB_MIGRATE=1 y usar scripts de pnpm para asegurar PATH
CMD ["sh", "-c", "if [ \"$SKIP_DB_MIGRATE\" = \"1\" ]; then echo 'Skipping DB migrate'; else pnpm db:migrate || echo 'Migration failed or not needed'; fi; pnpm start"]
