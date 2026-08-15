# --- Multi-Stage Build: AgriFamm Backend (NestJS) ---

# Stage 1: Build & Compile
FROM node:20-alpine AS builder

WORKDIR /app

# Install build prerequisites
RUN apk add --no-cache openssl libc6-compat

# Copy workspace package manifests
COPY package*.json ./
COPY apps/server/package*.json ./apps/server/
COPY packages/ ./packages/

# Install dependencies
RUN npm ci --workspace=server --include-workspace-root

# Copy server source code and prisma schema
COPY apps/server/ ./apps/server/

# Generate Prisma Client & Build TypeScript
WORKDIR /app/apps/server
RUN npx prisma generate
RUN npm run build

# Stage 2: Production Runner
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

RUN apk add --no-cache openssl libc6-compat

# Create non-root system user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nestjs

# Copy compiled files and dependencies
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/server/dist ./apps/server/dist
COPY --from=builder /app/apps/server/node_modules ./apps/server/node_modules
COPY --from=builder /app/apps/server/prisma ./apps/server/prisma
COPY --from=builder /app/apps/server/package.json ./apps/server/package.json

USER nestjs

EXPOSE 3001

WORKDIR /app/apps/server

CMD ["node", "dist/main.js"]
