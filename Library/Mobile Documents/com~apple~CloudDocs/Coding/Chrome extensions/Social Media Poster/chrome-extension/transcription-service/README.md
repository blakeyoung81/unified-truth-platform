# YouTube Transcription Service

A simple, ready-to-deploy transcription service for the Chrome extension's timestamp generation feature.

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
cd transcription-service
docker-compose up -d
```

The service will be available at `http://localhost:8000`

### Option 2: Docker

```bash
cd transcription-service
docker build -t transcription-service .
docker run -p 8000:8000 transcription-service
```

### Option 3: Python (Local Development)

```bash
cd transcription-service
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Install FFmpeg (required)
# macOS: brew install ffmpeg
# Ubuntu/Debian: sudo apt install ffmpeg
# Windows: Download from https://ffmpeg.org/download.html

python main.py
```

## API Usage

### Transcribe a Video

```bash
curl -X POST http://localhost:8000/api/transcribe \
  -H "Content-Type: application/json" \
  -d '{"videoUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"}'
```

### Response Format

```json
{
  "segments": [
    {
      "start": 0.0,
      "end": 5.2,
      "text": "Never gonna give you up..."
    },
    {
      "start": 5.2,
      "end": 10.5,
      "text": "Never gonna let you down..."
    }
  ],
  "full_text": "Full transcript..."
}
```

### Health Check

```bash
curl http://localhost:8000/health
```

## Configuration

Set environment variables:

- `WHISPER_MODEL_SIZE`: Model size (tiny, base, small, medium, large). Default: `base`
- `PORT`: Server port. Default: `8000`
- `HOST`: Server host. Default: `0.0.0.0`

## Deployment

### Railway

1. Fork this repository or create a new one with these files
2. Go to [Railway](https://railway.app)
3. Create new project → Deploy from GitHub
4. Select your repository
5. Railway will auto-detect Docker and deploy
6. Get your service URL (e.g., `https://your-app.railway.app`)
7. Set `TRANSCRIPTION_SERVICE_URL` in Supabase secrets

### Render

1. Create a new Web Service on [Render](https://render.com)
2. Connect your GitHub repository
3. Set build command: `docker build -t transcription-service .`
4. Set start command: `docker run -p $PORT:8000 transcription-service`
5. Deploy and get your service URL

### Fly.io

```bash
# Install flyctl
# Create fly.toml (see below)
fly launch
```

### VPS (DigitalOcean, Linode, etc.)

```bash
# SSH into your server
git clone <your-repo>
cd transcription-service
docker-compose up -d
```

Set up nginx reverse proxy for HTTPS:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Integration with Chrome Extension

1. Deploy this service (locally or to a server)
2. Get your service URL (e.g., `http://localhost:8000` or `https://your-service.com`)
3. Set the secret in Supabase:

```bash
supabase secrets set TRANSCRIPTION_SERVICE_URL=http://your-service-url
```

Or via Supabase Dashboard:
- Go to Project Settings → Edge Functions → Secrets
- Add: `TRANSCRIPTION_SERVICE_URL` = `http://your-service-url`

## Model Size Guide

| Model | Speed | Accuracy | Memory | Use Case |
|-------|-------|----------|--------|----------|
| tiny  | Fastest | Lower | ~150MB | Quick testing |
| base  | Fast | Good | ~250MB | **Recommended** |
| small | Medium | Better | ~750MB | Better accuracy |
| medium| Slow | Great | ~1.5GB | High accuracy |
| large | Slowest | Best | ~3GB | Best quality |

## Troubleshooting

### Service won't start

- Check if port 8000 is available: `lsof -i :8000`
- Check Docker logs: `docker logs transcription-service`
- Ensure FFmpeg is installed (for Docker, it's included)

### Transcription fails

- Check if video URL is valid
- Verify video is not private/restricted
- Check service logs for detailed errors
- Try a shorter video first

### Slow transcription

- Use a smaller model (`WHISPER_MODEL_SIZE=tiny`)
- Consider using a GPU-enabled deployment
- Check server resources (CPU/memory)

## License

MIT
