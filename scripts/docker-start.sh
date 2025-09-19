#!/bin/sh

set -e

echo "🚀 Iniciando aplicación Next.js con pnpm..."

# Verificar que pnpm está disponible
if ! command -v pnpm >/dev/null 2>&1; then
    echo "❌ ERROR: pnpm no está disponible"
    exit 1
fi

# Verificar variables de entorno críticas
if [ -z "$DATABASE_URL" ]; then
    echo "❌ ERROR: DATABASE_URL no está configurada"
    exit 1
fi

echo "📊 Configuración del entorno:"
echo "NODE_ENV: $NODE_ENV"
echo "PORT: $PORT"
echo "HOSTNAME: $HOSTNAME"
echo "DATABASE_URL: ${DATABASE_URL:0:25}..." # Solo mostrar los primeros 25 caracteres por seguridad

# Verificar que el build existe
if [ ! -d "/app/.next" ]; then
    echo "❌ ERROR: Build de Next.js no encontrado en /app/.next"
    exit 1
fi

# Verificar que node_modules existe
if [ ! -d "/app/node_modules" ]; then
    echo "❌ ERROR: node_modules no encontrado"
    exit 1
fi

# Esperar a que la base de datos esté disponible si usamos Docker network
if [ "$USE_DOCKER_NETWORK" = "true" ]; then
    echo "⏳ Esperando conexión a la base de datos..."

    # Instalar netcat si no está disponible
    if ! command -v nc >/dev/null 2>&1; then
        echo "📦 Instalando netcat..."
        apk add --no-cache netcat-openbsd
    fi

    # Extraer host y puerto de DATABASE_URL
    DB_HOST=$(echo $DATABASE_URL | sed -n 's/.*@\([^:]*\):.*/\1/p')
    DB_PORT=$(echo $DATABASE_URL | sed -n 's/.*:\([0-9]*\)\/.*/\1/p')

    if [ -n "$DB_HOST" ] && [ -n "$DB_PORT" ]; then
        echo "🔍 Verificando conexión a $DB_HOST:$DB_PORT"

        # Esperar hasta 120 segundos
        timeout=120
        while [ $timeout -gt 0 ]; do
            if nc -z "$DB_HOST" "$DB_PORT" 2>/dev/null; then
                echo "✅ Base de datos disponible en $DB_HOST:$DB_PORT"
                break
            fi
            echo "⏳ Esperando base de datos... ($timeout segundos restantes)"
            sleep 3
            timeout=$((timeout-3))
        done

        if [ $timeout -le 0 ]; then
            echo "❌ ERROR: No se pudo conectar a la base de datos después de 120 segundos"
            exit 1
        fi
    else
        echo "⚠️ No se pudo extraer host/puerto de DATABASE_URL, continuando sin verificación"
    fi

    # Pequeña pausa adicional para asegurar que la DB esté completamente lista
    echo "⏳ Esperando estabilización de la base de datos..."
    sleep 5
fi

# Verificar la salud de la aplicación después del inicio (en background)
health_check() {
    echo "🏥 Configurando health check..."
    sleep 30  # Esperar 30 segundos para que la app inicie

    for i in 1 2 3 4 5; do
        if wget --no-verbose --tries=1 --spider http://localhost:3000/api/health 2>/dev/null; then
            echo "✅ Health check exitoso"
            return 0
        fi
        echo "⏳ Health check fallido, reintentando ($i/5)..."
        sleep 10
    done

    echo "❌ Health check falló después de 5 intentos"
}

# Ejecutar health check en background
health_check &

# Iniciar la aplicación
echo "🎯 Iniciando servidor Next.js con pnpm..."
echo "🌐 La aplicación estará disponible en http://localhost:$PORT"

# Usar exec para reemplazar el proceso shell con pnpm
exec pnpm start