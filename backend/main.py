from fastapi import FastAPI, HTTPException, UploadFile, File, Form, Request
from fastapi.responses import JSONResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
import uuid
from typing import Optional
from voice_module.backend.services.voice_orchestrator import VoiceOrchestrator
from pydantic import BaseModel

app = FastAPI(title="Voice Replication Module API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve generated audio files
os.makedirs("voice_module/assets/outputs", exist_ok=True)
os.makedirs("voice_module/assets/voices", exist_ok=True)
app.mount("/outputs", StaticFiles(directory="voice_module/assets/outputs"), name="outputs")

orchestrator = VoiceOrchestrator()

class GenerateVoiceRequest(BaseModel):
    text: str
    voice_id: str
    emotion: Optional[str] = "neutral"
    pitch: Optional[float] = 1.0
    speed: Optional[float] = 1.0
    tone: Optional[str] = "neutral"

@app.get("/status")
async def get_status():
    return {"status": "online", "message": "Voice Module is ready."}

@app.get("/voices")
async def get_voices():
    try:
        voices_data = await orchestrator.get_all_voices()
        # Ensure it always returns a list of voices
        if isinstance(voices_data, dict) and "voices" in voices_data:
            return voices_data
        return {"voices": voices_data if isinstance(voices_data, list) else []}
    except Exception as e:
        print(f"Backend error in get_voices: {e}")
        return {"voices": []}

@app.post("/clone-voice")
async def clone_voice(
    name: str = Form(...),
    description: str = Form(""),
    files: list[UploadFile] = File(...)
):
    try:
        temp_files = []
        for file in files:
            temp_filename = f"voice_module/assets/voices/{uuid.uuid4()}_{file.filename}"
            with open(temp_filename, "wb") as f:
                f.write(await file.read())
            temp_files.append(temp_filename)
        
        voice_id = await orchestrator.clone_voice(name, description, temp_files)
        
        # Optionally cleanup temp files
        # for f in temp_files: os.remove(f)
        
        return {"voice_id": voice_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate-voice")
async def generate_voice(request: GenerateVoiceRequest):
    try:
        filename = await orchestrator.generate_speech(
            text=request.text,
            voice_id=request.voice_id,
            emotion=request.emotion,
            pitch=request.pitch,
            speed=request.speed,
            tone=request.tone
        )
        
        audio_url = f"/outputs/{filename}"
        return {"audio_url": audio_url}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
