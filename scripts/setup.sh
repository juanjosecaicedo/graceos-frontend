#!/bin/bash

echo "🚀 Setting up Church Admin System..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please update the .env file with your actual database credentials"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Start Docker containers
echo "🐳 Starting Docker containers..."
docker-compose up -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 10

# Generate database schema
echo "🗄️  Generating database schema..."
npm run db:generate

# Run migrations
echo "🔄 Running database migrations..."
npm run db:migrate

# Seed database
echo "🌱 Seeding database with initial data..."
npm run db:seed

echo "✅ Setup complete!"
echo ""
echo "🔑 Test credentials:"
echo "Admin: admin@iglesia.com / admin123"
echo "Pastor: pastor@iglesia.com / password123"
echo "Member: maria@iglesia.com / member123"
echo ""
echo "🚀 Start the development server with: npm run dev"
echo "📊 View database with: npm run db:studio"
