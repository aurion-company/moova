# syntax=docker/dockerfile:1.7
# MOOVA Tickets — Ultra-lightweight multi-stage Next.js standalone image (node:22-alpine)

FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

# 1. Dependências do monorepo (garante devDependencies mesmo se Coolify enviar NODE_ENV=production)
FROM base AS deps
ENV NODE_ENV=development
COPY package.json package-lock.json* ./
COPY apps/web-portal/package.json ./apps/web-portal/
COPY packages/database/package.json ./packages/database/
COPY packages/i18n/package.json ./packages/i18n/
COPY packages/shared-types/package.json ./packages/shared-types/
COPY packages/ui/package.json ./packages/ui/
RUN npm ci --include=dev --ignore-scripts

# 2. Build (Prisma Client + Next.js standalone)
FROM base AS builder
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run db:generate
RUN npm --workspace=web-portal run build

# 3. Runtime final mínimo (~150MB)
FROM node:22-alpine AS runner
RUN apk add --no-cache openssl
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/apps/web-portal/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/web-portal/.next/static ./apps/web-portal/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/web-portal/public ./apps/web-portal/public
COPY --from=builder --chown=nextjs:nodejs /app/packages/database/prisma ./packages/database/prisma

USER nextjs
EXPOSE 3000

CMD ["node", "apps/web-portal/server.js"]
