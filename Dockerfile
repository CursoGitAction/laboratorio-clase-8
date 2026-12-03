# syntax=docker/dockerfile:1

# npm ci corre en Node 22. La etapa final es Alpine 3.14 a proposito.
# Trivy actual ya no lista CVEs de esa rama, porque no tiene soporte.
# El rojo del laboratorio sale de lodash y minimist, que viajan en la imagen.
# El arreglo es cambiar esta base a alpine:latest y subir esas dos librerias.
# apk upgrade se queda: alpine:latest todavia trae paquetes HIGH que el
# indice de Alpine ya corrigio. Sin esa linea, el escaneo sigue en rojo.

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY src ./src

FROM alpine:latest
RUN apk add --no-cache nodejs \
  && apk upgrade --no-cache \
  && addgroup -S node \
  && adduser -S -G node node
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/src ./src
COPY package.json package-lock.json ./
USER node
EXPOSE 3000
CMD ["node", "src/index.js"]
