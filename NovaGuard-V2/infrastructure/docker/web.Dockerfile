FROM node:20-alpine AS builder
WORKDIR /app
COPY packages ./packages
COPY apps/web ./apps/web
WORKDIR /app/apps/web
RUN npm ci && npm run build

FROM nginx:1.27-alpine
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
COPY infrastructure/nginx/web-spa.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
