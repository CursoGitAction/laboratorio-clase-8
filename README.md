# Clase 8 — repo base del laboratorio

API de pedidos. `GET /health` responde el estado, `GET /pedidos` y `GET /pedidos/resumen` leen la lista en memoria, y `POST /pedidos` agrega uno.

Este directorio es el que se forkea. No trae workflow: en la clase se crea `.github/workflows/ci-completo.yml` desde cero.

## Qué está roto a propósito

Los tests pasan. Trivy, sobre la imagen, no:

- La etapa final del Dockerfile es `alpine:3.14`. Esa rama ya no recibe avisos en Trivy: el rojo no sale del sistema operativo.
- `lodash@4.17.20` y `minimist@1.2.5` entran en la imagen. El parche vigente, leído de la columna Fixed Version y del registro de npm, es `lodash@4.18.1` y `minimist@1.2.8`. `4.17.21` deja un HIGH abierto y `4.18.0` es un release marcado como malo.

`apk upgrade` ya está en el Dockerfile. Hace falta cuando la base pasa a `alpine:latest`: esa imagen todavía publica paquetes HIGH que el índice ya corrigió.

## En la máquina

```bash
npm ci
npm test
docker build -t clase8 .
docker run --rm -p 3000:3000 clase8
curl -s localhost:3000/health
```

Los tests piden Node 20 o más nuevo. El contenedor arranca con el Node que trae Alpine 3.14; por eso el servidor sigue en CommonJS.
