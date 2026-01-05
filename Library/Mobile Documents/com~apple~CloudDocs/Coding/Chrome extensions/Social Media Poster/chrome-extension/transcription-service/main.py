"""
YouTube Transcription Service
A simple FastAPI service that downloads YouTube audio and transcribes it with timestamps.
Compatible with the Chrome extension's generate-timestamps Edge Function.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import yt_dlp
import whisper
import os
import tempfile
import json
from typing import List, Optional
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="YouTube Transcription Service")

# Enable CORS for Supabase Edge Functions
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Whisper model (cache it)
WHISPER_MODEL_SIZE = os.getenv("WHISPER_MODEL_SIZE", "base")
logger.info(f"Loading Whisper model: {WHISPER_MODEL_SIZE}")
whisper_model = whisper.load_model(WHISPER_MODEL_SIZE)
logger.info("Whisper model loaded successfully")


class VideoRequest(BaseModel):
    videoUrl: str


class Segment(BaseModel):
    start: float
    end: float
    text: str


class TranscriptionResponse(BaseModel):
    segments: List[Segment]
    full_text: Optional[str] = None


def download_audio(video_url: str, output_path: str) -> str:
    """Download audio from YouTube video using yt-dlp."""
    ydl_opts = {
        'format': 'bestaudio/best',
        'outtmpl': output_path,
        'postprocessors': [{
            'key': 'FFmpegExtractAudio',
            'preferredcodec': 'mp3',
            'preferredquality': '192',
        }],
        'quiet': True,
        'no_warnings': True,
    }
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([video_url])
            # yt-dlp adds extension, so find the actual file
            audio_file = output_path.replace('%(ext)s', 'mp3')
            if not os.path.exists(audio_file):
                # Try without extension in template
                audio_file = output_path + '.mp3'
            if not os.path.exists(audio_file):
                # List files in temp dir to find the actual filename
                temp_dir = os.path.dirname(output_path)
                files = [f for f in os.listdir(temp_dir) if f.endswith('.mp3')]
                if files:
                    audio_file = os.path.join(temp_dir, files[0])
            
            if os.path.exists(audio_file):
                logger.info(f"Audio downloaded: {audio_file}")
                return audio_file
            else:
                raise Exception(f"Audio file not found after download. Expected: {audio_file}")
    except Exception as e:
        logger.error(f"Error downloading audio: {str(e)}")
        raise


def transcribe_audio(audio_file: str) -> dict:
    """Transcribe audio file using Whisper."""
    try:
        logger.info(f"Transcribing audio: {audio_file}")
        result = whisper_model.transcribe(audio_file, verbose=False, word_timestamps=False)
        logger.info(f"Transcription complete: {len(result.get('segments', []))} segments")
        return result
    except Exception as e:
        logger.error(f"Error transcribing audio: {str(e)}")
        raise


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "model": WHISPER_MODEL_SIZE}


@app.post("/api/transcribe", response_model=TranscriptionResponse)
@app.post("/transcribe", response_model=TranscriptionResponse)
async def transcribe_video(request: VideoRequest):
    """
    Transcribe a YouTube video.
    
    Request body:
    {
        "videoUrl": "https://www.youtube.com/watch?v=..."
    }
    
    Response:
    {
        "segments": [
            {"start": 0.0, "end": 5.2, "text": "Hello and welcome..."},
            ...
        ],
        "full_text": "Full transcript text..."
    }
    """
    video_url = request.videoUrl
    
    if not video_url:
        raise HTTPException(status_code=400, detail="videoUrl is required")
    
    # Validate YouTube URL
    if "youtube.com" not in video_url and "youtu.be" not in video_url:
        raise HTTPException(status_code=400, detail="Invalid YouTube URL")
    
    temp_dir = tempfile.mkdtemp()
    audio_path = os.path.join(temp_dir, "audio.%(ext)s")
    audio_file = None
    
    try:
        # Step 1: Download audio
        logger.info(f"Downloading audio from: {video_url}")
        audio_file = download_audio(video_url, audio_path)
        
        # Step 2: Transcribe
        logger.info("Starting transcription...")
        result = transcribe_audio(audio_file)
        
        # Step 3: Format response
        segments = []
        for seg in result.get("segments", []):
            segments.append(Segment(
                start=round(seg["start"], 2),
                end=round(seg["end"], 2),
                text=seg["text"].strip()
            ))
        
        full_text = result.get("text", "").strip()
        
        logger.info(f"Transcription complete: {len(segments)} segments")
        
        return TranscriptionResponse(
            segments=segments,
            full_text=full_text
        )
        
    except Exception as e:
        logger.error(f"Error processing video: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")
    
    finally:
        # Cleanup temporary files
        try:
            if audio_file and os.path.exists(audio_file):
                os.remove(audio_file)
            if os.path.exists(temp_dir):
                os.rmdir(temp_dir)
        except Exception as e:
            logger.warning(f"Error cleaning up temp files: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0")
    uvicorn.run(app, host=host, port=port)
