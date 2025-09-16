# Dockerfile - Versión simplificada para debug
FROM node:20-alpine

# Instalar dependencias del sistema
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Habilitar pnpm
RUN corepack enable pnpm

# Copiar archivos de configuración (incluyendo el .mjs correcto)
COPY package.json pnpm-lock.yaml* .npmrc* ./
COPY next.config.mjs tsconfig.json tailwind.config.* postcss.config.* ./

# Instalar dependencias
RUN pnpm install --frozen-lockfile

# Copiar código fuente
COPY . .

# Variables de entorno necesarias para el build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Variables de entorno para evitar errores de conexión durante build
# (Estas son placeholder para el build, no para runtime)
ENV DB_HOST=placeholder
ENV DB_USER=placeholder
ENV DB_PASSWORD=placeholder
ENV DB_ROOT_PASSWORD=placeholder
ENV DB_NAME=placeholder
ENV DB_PORT=3306
ENV JWT_SECRET=placeholder-jwt-secret-for-build-only-minimum-32-chars
ENV JWT_EXPIRES_IN=24h
ENV REDIS_URL=redis://placeholder:6379

# Variables adicionales que pueden ser necesarias
ENV NEXTAUTH_URL=http://localhost:3000
ENV NEXT_PUBLIC_APP_URL=http://localhost:3000

# Mostrar información de debug
RUN echo "=== DEBUG INFO ===" && \
    node --version && \
    pnpm --version && \
    ls -la && \
    echo "=== CONFIG FILES ===" && \
    ls -la *.config.* *.json *.mjs 2>/dev/null || echo "Some config files missing" && \
    echo "=== NEXT CONFIG ===" && \
    cat next.config.mjs

# Limpiar cache y reinstalar para asegurar dependencias correctas
RUN pnpm store prune && \
    rm -rf .next && \
    rm -rf node_modules/.cache

# Intentar build con output detallado
RUN echo "=== STARTING BUILD ===" && \
    pnpm run build

# Exponer puerto
EXPOSE 3000

# Comando de inicio simple
CMD ["pnpm", "start"]