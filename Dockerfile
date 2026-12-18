# syntax=docker/dockerfile:1

# --- Build: compile the SPA into static files -------------------------------
FROM node:26-alpine AS build

WORKDIR /app

# Dependencies first, so this layer is reused until the lockfile changes
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# --- Runtime: nginx serving only the built files ----------------------------
# The unprivileged image runs as the `nginx` user (UID 101) and listens on 8080.
FROM nginxinc/nginx-unprivileged:stable-alpine

# Security updates published after the base image was built
USER root
RUN apk upgrade --no-cache
# A numeric UID lets Kubernetes verify that the container is not root
USER 101

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
