# Development stage
FROM node:20-alpine AS development

USER root
WORKDIR /app

COPY package*.json ./
RUN npm ci --no-audit --progress=false --unsafe-perm=true
COPY --chmod=755 docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

EXPOSE 5173


ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["npm", "run", "dev"]

# Build stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
# NODE_ENV=development ensures devDependencies (tsc, vite) are installed
RUN NODE_ENV=development npm ci --no-audit --progress=false --unsafe-perm=true
COPY . .
ARG VITE_API_ROOT
ENV VITE_API_ROOT=$VITE_API_ROOT
# Project Hub error reports (src/lib/hub.ts). Public by design; empty means no reports.
ARG VITE_HUB_INGEST_KEY=""
ARG VITE_APP_RELEASE=""
ENV VITE_HUB_INGEST_KEY=$VITE_HUB_INGEST_KEY VITE_APP_RELEASE=$VITE_APP_RELEASE
RUN npm run build

# Production stage
FROM nginx:alpine AS production
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]