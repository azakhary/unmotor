FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends zip unzip \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY website/package.json website/package-lock.json ./website/
RUN npm ci --include=dev && npm --prefix website ci --include=dev
COPY . .
ARG SITE_ORIGIN
RUN npm test && npm run docs:check && npm run build:site && npm run check:site

FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/website/dist/ /srv/
EXPOSE 8080
