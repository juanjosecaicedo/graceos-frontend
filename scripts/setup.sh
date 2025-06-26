#!/bin/bash

echo "🚀 Setting up Church Admin Backend..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Copy environment file
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✅ .env file created. Please update the values if needed."
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Start database
echo "🐳 Starting MySQL database..."
docker-compose up -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 10

# Generate and run migrations
echo "🔄 Generating database schema..."
npm run db:generate

echo "🔄 Running migrations..."
npm run db:push

# Seed database
echo "🌱 Seeding database..."
npm run db:seed

echo "✅ Setup complete!"
echo ""
echo "🔑 Test credentials:"
echo "Admin: admin@iglesia.com / admin123"
echo "Pastor: pastor@iglesia.com / password123"
echo "Member: maria@iglesia.com / member123"
echo ""
echo "🚀 Start the development server with: npm run dev"
echo "📊 Open Drizzle Studio with: npm run db:studio"
