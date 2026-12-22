# Despliegue

Cada push a `production` compila la imagen en GitHub Actions, la publica en
GHCR y avisa a Coolify para que la descargue
([deploy.yml](../.github/workflows/deploy.yml)). No se compila en el VPS:
`next build` necesita unos 3 GB de RAM y dejaba el servidor sin memoria.

## Configuración inicial

El orden importa: hasta crear las variables, el workflow se omite; sin los
secretos de Coolify, publica la imagen pero no despliega.

### 1. Variables en GitHub

*Settings > Secrets and variables > Actions > Variables*, con los mismos valores
que usa hoy la aplicación en Coolify:

- `NEXT_APP_NAME`
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_LARAVEL_API_URL`
- `NEXT_PUBLIC_REVERB_APP_KEY`
- `NEXT_PUBLIC_REVERB_HOST`
- `NEXT_PUBLIC_REVERB_PORT`
- `NEXT_PUBLIC_REVERB_SCHEME`

Quedan incrustadas en la imagen: cambiarlas exige volver a compilar. Una
`NEXT_PUBLIC_*` nueva debe agregarse también al `Dockerfile` y a `deploy.yml`.

### 2. Primera imagen

Ejecuta *Actions > Build and deploy > Run workflow* sobre `production`.

### 3. Acceso del VPS a GHCR

La imagen es privada. En el VPS, con un token de GitHub con `read:packages`:

```bash
docker login ghcr.io -u juanjosecaicedo
```

### 4. Aplicación en Coolify

1. Crea una aplicación **Docker Image** con
   `ghcr.io/juanjosecaicedo/graceos-frontend`, etiqueta `latest` y puerto 3000.
2. Copia las variables de entorno de la aplicación actual, incluidos los
   secretos del servidor (`AUTH_SECRET`, `PUBLIC_API_KEY`, `WEB_PROXY_SECRET`…).
3. Pruébala con un dominio temporal.
4. Desactiva el auto-deploy de la aplicación anterior y mueve el dominio.

### 5. Despliegue automático

Habilita la API de Coolify, crea un token con permiso *Deploy* y guarda en
*Actions > Secrets* `COOLIFY_WEBHOOK` (URL de *Webhooks > Deploy webhook* de la
aplicación nueva) y `COOLIFY_TOKEN`. Usa el panel por HTTPS: con `http://` el
token viaja sin cifrar.

## Volver a una versión anterior

Cada imagen también se publica con el SHA del commit. Cambia la etiqueta
`latest` por ese SHA en Coolify y redespliega.
