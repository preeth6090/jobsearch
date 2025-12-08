#!/bin/bash

# Job Search AI Assistant - Quick Test Script
# This script helps verify Phase 1 and Phase 2 are working

set -e  # Exit on error

echo "================================"
echo "Job Search AI Assistant - Test Script"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print success
success() {
    echo -e "${GREEN}✓ $1${NC}"
}

# Function to print error
error() {
    echo -e "${RED}✗ $1${NC}"
}

# Function to print info
info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

echo "Step 1: Checking Prerequisites..."
echo "-----------------------------------"

# Check Java
if command -v java &> /dev/null; then
    JAVA_VERSION=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}' | cut -d'.' -f1)
    if [ "$JAVA_VERSION" -ge "21" ]; then
        success "Java 21+ installed"
    else
        error "Java 21+ required, found version $JAVA_VERSION"
        exit 1
    fi
else
    error "Java not found"
    exit 1
fi

# Check Maven
if command -v mvn &> /dev/null; then
    success "Maven installed"
else
    error "Maven not found"
    exit 1
fi

# Check Docker
if command -v docker &> /dev/null; then
    success "Docker installed"
else
    error "Docker not found"
    exit 1
fi

# Check Node
if command -v node &> /dev/null; then
    success "Node.js installed"
else
    error "Node.js not found"
    exit 1
fi

echo ""
echo "Step 2: Checking Docker Containers..."
echo "--------------------------------------"

# Check if containers are running
if docker ps | grep -q "job-assistant-postgres"; then
    success "PostgreSQL container running"
else
    error "PostgreSQL container not running"
    info "Run: docker-compose up -d postgres"
fi

if docker ps | grep -q "job-assistant-redis"; then
    success "Redis container running"
else
    error "Redis container not running"
    info "Run: docker-compose up -d redis"
fi

if docker ps | grep -q "job-assistant-rabbitmq"; then
    success "RabbitMQ container running"
else
    error "RabbitMQ container not running"
    info "Run: docker-compose up -d rabbitmq"
fi

echo ""
echo "Step 3: Testing Service Endpoints..."
echo "-------------------------------------"

# Test Auth Service
if curl -s http://localhost:8081/actuator/health | grep -q "UP"; then
    success "Auth Service is UP (port 8081)"
else
    error "Auth Service is DOWN"
    info "Start with: cd auth-service && mvn spring-boot:run"
fi

# Test AI Service
if curl -s http://localhost:8086/actuator/health | grep -q "UP"; then
    success "AI Service is UP (port 8086)"
else
    error "AI Service is DOWN"
    info "Start with: cd ai-service && mvn spring-boot:run"
fi

# Test Email Service
if curl -s http://localhost:8082/actuator/health | grep -q "UP"; then
    success "Email Service is UP (port 8082)"
else
    error "Email Service is DOWN"
    info "Start with: cd email-service && mvn spring-boot:run"
fi

# Test Frontend
if curl -s http://localhost:3000 &> /dev/null; then
    success "Frontend is UP (port 3000)"
else
    error "Frontend is DOWN"
    info "Start with: cd frontend && npm run dev"
fi

echo ""
echo "Step 4: Testing API Endpoints..."
echo "---------------------------------"

# Test Auth Login
info "Testing Auth Service login..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8081/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test@1234"}' 2>/dev/null || echo "")

if echo "$LOGIN_RESPONSE" | grep -q "accessToken"; then
    success "Auth login endpoint working"
    # Extract token for further tests
    TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
else
    error "Auth login endpoint failed"
    info "Response: $LOGIN_RESPONSE"
fi

echo ""
echo "================================"
echo "Test Summary"
echo "================================"
echo ""
echo "Next Steps:"
echo "1. If any services are DOWN, start them using the commands shown above"
echo "2. Open http://localhost:3000 in your browser"
echo "3. Login with: test@example.com / Test@1234"
echo "4. Follow TESTING_GUIDE.md for complete testing"
echo ""
echo "For Google OAuth setup, see TESTING_GUIDE.md Part 1"
echo ""
