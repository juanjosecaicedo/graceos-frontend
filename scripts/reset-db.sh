#!/bin/bash

echo "🔄 Resetting database..."

# Stop and remove containers
echo "Stopping Docker containers..."
docker-compose down

# Remove volumes to completely reset database
echo "Removing database volumes..."
docker-compose down -v

# Start fresh containers
echo "Starting fresh Docker containers..."
docker-compose up -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 15

# Generate and push schema
echo "🗄️  Generating and pushing database schema..."
npm run db:generate
npm run db:push

# Seed database
echo "🌱 Seeding database..."
npm run db:seed

echo "✅ Database reset complete!"
echo ""
echo "🔑 Test credentials:"
echo "Admin: admin@iglesia.com / admin123"
echo "Pastor: pastor@iglesia.com / password123"
echo "Member: maria@iglesia.com / member123"
