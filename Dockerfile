# Multi-stage Dockerfile for Minisource Auth Frontend

# Stage 1: Builder
FROM node:20-alpine AS builder
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_TLS_REJECT_UNAUTHORIZED=0
ENV NODE_PATH=/app/design-system/node_modules:/app/auth/front/node_modules

# Copy design-system and auth/front
COPY design-system ./design-system
COPY auth/front ./auth/front

# Install design-system dependencies
WORKDIR /app/design-system
RUN npm install --legacy-peer-deps --no-audit --no-fund || true

# Install auth/front dependencies including lucide-react
WORKDIR /app/auth/front
RUN npm install lucide-react --legacy-peer-deps --no-audit --no-fund && npm install --legacy-peer-deps --no-audit --no-fund

# Build the application
RUN npm run build

# Stage 2: Production Runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/auth/front/public ./public
COPY --from=builder /app/auth/front/.next/standalone ./
COPY --from=builder /app/auth/front/.next/static ./.next/static

RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

CMD ["node", "server.js"]
