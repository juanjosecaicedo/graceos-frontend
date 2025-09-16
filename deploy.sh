#!/bin/bash
# deploy.sh - Script de despliegue para producción

set -e

echo "🚀 Iniciando despliegue de la aplicación..."

# Variables
ENV_FILE=".env.production"
COMPOSE_FILE="docker-compose.prod.yml"

# Verificar que existan los archivos necesarios
if [ ! -f "$ENV_FILE" ]; then
    echo "❌ Error: Archivo $ENV_FILE no encontrado"
    echo "Copia .env.production.example y configura las variables"
    exit 1
fi

if [ ! -f "$COMPOSE_FILE" ]; then
    echo "❌ Error: Archivo $COMPOSE_FILE no encontrado"
    exit 1
fi

echo "✅ Archivos de configuración encontrados"

# Crear directorio de uploads si no existe
mkdir -p uploads
mkdir -p mysql-init

# Detener contenedores existentes
echo "🛑 Deteniendo contenedores existentes..."
docker-compose -f $COMPOSE_FILE --env-file $ENV_FILE down

# Construir imágenes
echo "🔨 Construyendo imágenes..."
docker-compose -f $COMPOSE_FILE --env-file $ENV_FILE build --no-cache

# Iniciar servicios
echo "🚀 Iniciando servicios..."
docker-compose -f $COMPOSE_FILE --env-file $ENV_FILE up -d

# Esperar a que la base de datos esté lista
echo "⏳ Esperando a que la base de datos esté lista..."
sleep 30

# Ejecutar migraciones
echo "🗄️ Ejecutando migraciones de base de datos..."
docker-compose -f $COMPOSE_FILE --env-file $ENV_FILE exec app npm run db:push

echo "✅ Despliegue completado exitosamente!"
echo ""
echo "📊 Estado de los servicios:"
docker-compose -f $COMPOSE_FILE --env-file $ENV_FILE ps

echo ""
echo "🌐 La aplicación debería estar disponible en http://localhost:3000"
echo "📈 Para ver logs en tiempo real: docker-compose -f $COMPOSE_FILE logs -f"