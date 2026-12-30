FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json ./
COPY packages ./packages
COPY apps/api ./apps/api
COPY database ./database
WORKDIR /app/apps/api
RUN npm ci && npx prisma generate --schema=../../database/schema.prisma && npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S novaguard && adduser -S novaguard -G novaguard
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/node_modules ./node_modules
COPY --from=builder /app/apps/api/package.json ./package.json
USER novaguard
EXPOSE 3000
CMD ["node", "dist/main.js"]
