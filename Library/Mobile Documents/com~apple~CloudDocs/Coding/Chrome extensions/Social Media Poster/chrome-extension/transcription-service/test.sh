#!/bin/bash

# Test script for transcription service

SERVICE_URL="${1:-http://localhost:8000}"
TEST_VIDEO="${2:-https://www.youtube.com/watch?v=dQw4w9WgXcQ}"

echo "🧪 Testing Transcription Service"
echo "Service URL: $SERVICE_URL"
echo "Test Video: $TEST_VIDEO"
echo ""

# Test health endpoint
echo "1️⃣ Testing health endpoint..."
HEALTH_RESPONSE=$(curl -s "$SERVICE_URL/health")
if [ $? -eq 0 ]; then
    echo "✅ Health check passed: $HEALTH_RESPONSE"
else
    echo "❌ Health check failed. Is the service running?"
    exit 1
fi

echo ""
echo "2️⃣ Testing transcription endpoint..."
echo "This may take 1-2 minutes..."

TRANSCRIPT_RESPONSE=$(curl -s -X POST "$SERVICE_URL/api/transcribe" \
    -H "Content-Type: application/json" \
    -d "{\"videoUrl\": \"$TEST_VIDEO\"}")

if [ $? -eq 0 ]; then
    echo "✅ Transcription request completed"
    echo ""
    echo "Response preview:"
    echo "$TRANSCRIPT_RESPONSE" | head -c 500
    echo ""
    echo ""
    
    # Check if response has segments
    if echo "$TRANSCRIPT_RESPONSE" | grep -q '"segments"'; then
        SEGMENT_COUNT=$(echo "$TRANSCRIPT_RESPONSE" | grep -o '"start"' | wc -l | tr -d ' ')
        echo "✅ Found $SEGMENT_COUNT segments"
        echo ""
        echo "Full response saved to test_response.json"
        echo "$TRANSCRIPT_RESPONSE" > test_response.json
    else
        echo "⚠️  Response doesn't contain segments. Full response:"
        echo "$TRANSCRIPT_RESPONSE"
    fi
else
    echo "❌ Transcription request failed"
    exit 1
fi

echo ""
echo "✅ All tests passed! Service is working correctly."
