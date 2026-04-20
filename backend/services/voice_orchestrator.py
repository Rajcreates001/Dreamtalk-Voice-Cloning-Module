import os
from voice_module.integrations.elevenlabs_api import ElevenLabsAPI
from voice_module.backend.services.emotion_voice_mapping import EmotionVoiceMapper
import uuid

class VoiceOrchestrator:
    def __init__(self):
        self.eleven_labs = ElevenLabsAPI()
        self.mapper = EmotionVoiceMapper()

    async def generate_speech(self, text: str, voice_id: str, emotion: str, pitch: float, speed: float, tone: str):
        # 1. Apply prosody/punctuation based on emotion
        enhanced_text = self.mapper.apply_prosody(text, emotion)
        
        # 2. Get voice settings
        voice_settings = self.mapper.get_voice_settings(emotion, pitch, speed, tone)
        
        # 3. Generate audio
        audio_content = await self.eleven_labs.text_to_speech(voice_id, enhanced_text, voice_settings)
        
        # 4. Save to file (temporary or cached)
        filename = f"{uuid.uuid4()}.mp3"
        filepath = os.path.join("voice_module/assets/outputs", filename)
        
        with open(filepath, "wb") as f:
            f.write(audio_content)
            
        return filename

    async def clone_voice(self, name: str, description: str, audio_files: list):
        # ElevenLabs cloning
        result = await self.eleven_labs.clone_voice(name, description, audio_files)
        return result.get("voice_id")

    async def get_all_voices(self):
        return await self.eleven_labs.get_voices()
