#!/bin/bash

# Quick start script for transcription service

echo "🚀 Starting YouTube Transcription Service..."
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "   Visit: https://www.docker.com/products/docker-desktop"
    exit 1
fi

# Check if docker-compose is available
if command -v docker-compose &> /dev/null; then
    COMPOSE_CMD="docker-compose"
elif docker compose version &> /dev/null; then
    COMPOSE_CMD="docker compose"
else
    echo "❌ docker-compose is not available. Please install docker-compose."
    exit 1
fi

# Start the service
echo "📦 Starting service with Docker Compose..."
$COMPOSE_CMD up -d

# Wait a bit for the service to start
echo "⏳ Waiting for service to start..."
sleep 5

# Check health
echo "🏥 Checking service health..."
if curl -s http://localhost:8000/health > /dev/null; then
    echo "✅ Service is running!"
    echo ""
    echo "📍 Service URL: http://localhost:8000"
    echo "📡 API Endpoint: http://localhost:8000/api/transcribe"
    echo ""
    echo "To set in Supabase:"
    echo "  supabase secrets set TRANSCRIPTION_SERVICE_URL=http://localhost:8000"
    echo ""
    echo "To view logs:"
    echo "  docker logs transcription-service"
    echo ""
    echo "To stop the service:"
    echo "  docker-compose down"
else
    echo "⚠️  Service may still be starting. Check logs with:"
    echo "  docker logs transcription-service"
fi
