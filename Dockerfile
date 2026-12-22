FROM node:22-alpine AS base

# Versión exacta para builds reproducibles. Se instala con npm (sin Corepack)
# porque pnpm 12 es un binario nativo que se instala mediante un script.
ARG PNPM_VERSION=12.23.0
RUN npm install -g pnpm@${PNPM_VERSION}

# Misma ruta del store en todas las etapas que usan pnpm
ENV pnpm_config_store_dir=/pnpm/store

WORKDIR /app

# ─── deps ────────────────────────────────────────────────────────────────────
FROM base AS deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
#COPY patches ./patches
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
  pnpm install --frozen-lockfile

# ─── builder ─────────────────────────────────────────────────────────────────
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Variables que Next.js fija durante el build.
# Los secretos del servidor se configuran solo en runtime.
ARG NEXT_APP_NAME
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_LARAVEL_API_URL
ARG NEXT_PUBLIC_REVERB_APP_KEY
ARG NEXT_PUBLIC_REVERB_HOST
ARG NEXT_PUBLIC_REVERB_PORT
ARG NEXT_PUBLIC_REVERB_SCHEME

ENV NEXT_TELEMETRY_DISABLED=1
#ENV NODE_OPTIONS="--max-old-space-size=768"

RUN --mount=type=cache,id=next,target=/app/.next/cache \
  pnpm build

# ─── runner ──────────────────────────────────────────────────────────────────
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs && \
  adduser --system --uid 1001 -G nodejs nextjs

COPY --from=builder /app/public ./public

RUN mkdir .next && chown nextjs:nodejs .next

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
