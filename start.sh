#!/bin/bash

# Job Search AI Assistant - Quick Start Script

set -e

echo "🚀 Job Search AI Assistant - Quick Start"
echo "========================================"
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

command -v docker >/dev/null 2>&1 || { echo "❌ Docker is not installed. Please install Docker first."; exit 1; }
command -v docker-compose >/dev/null 2>&1 || { echo "❌ Docker Compose is not installed. Please install Docker Compose first."; exit 1; }
command -v mvn >/dev/null 2>&1 || { echo "❌ Maven is not installed. Please install Maven first."; exit 1; }

echo "✅ All prerequisites are installed"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit .env file and add your API keys:"
    echo "   - GOOGLE_CLIENT_ID"
    echo "   - GOOGLE_CLIENT_SECRET"
    echo "   - GEMINI_API_KEY"
    echo ""
    read -p "Press Enter after you've updated the .env file..."
fi

# Build the project
echo "🔨 Building the project..."
mvn clean install -DskipTests

# Start infrastructure
echo "🐳 Starting infrastructure (PostgreSQL, Redis, RabbitMQ)..."
docker-compose up -d postgres redis rabbitmq

# Wait for services to be healthy
echo "⏳ Waiting for services to be ready..."
sleep 15

# Check service health
echo "🏥 Checking service health..."
docker-compose ps

echo ""
echo "✅ Infrastructure is ready!"
echo ""
echo "🚀 Starting microservices..."
echo "   You can now start individual services:"
echo ""
echo "   Terminal 1: cd auth-service && mvn spring-boot:run"
echo "   Terminal 2: cd ai-service && mvn spring-boot:run"
echo "   Terminal 3: cd application-service && mvn spring-boot:run"
echo ""
echo "   Or use Docker Compose to start all services:"
echo "   docker-compose up --build"
echo ""
echo "📚 Access Points:"
echo "   - Frontend: http://localhost:3000"
echo "   - API Gateway: http://localhost:8080"
echo "   - Auth Service Swagger: http://localhost:8081/swagger-ui.html"
echo "   - RabbitMQ Management: http://localhost:15672 (admin/changeme_rabbitmq_password)"
echo ""
echo "🧪 Test User Credentials:"
echo "   Email: test@example.com"
echo "   Password: Test@1234"
echo ""
echo "Happy job hunting! 🎯"
