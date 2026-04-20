import httpx
import os
from voice_module.configs.settings import settings

class ElevenLabsAPI:
    def __init__(self):
        self.api_key = settings.ELEVENLABS_API_KEY
        self.base_url = "https://api.elevenlabs.io/v1"
        self.headers = {
            "xi-api-key": self.api_key,
            "Content-Type": "application/json"
        }

    async def get_voices(self):
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(f"{self.base_url}/voices", headers=self.headers)
                if response.status_code == 401:
                    # Return a default list if unauthorized (for demo/dev)
                    return {"voices": [{"voice_id": "default", "name": "Default Voice (API Key Missing)"}]}
                response.raise_for_status()
                return response.json()
        except Exception as e:
            print(f"Error fetching voices: {e}")
            return {"voices": [{"voice_id": "error", "name": "Error loading voices"}]}

    async def text_to_speech(self, voice_id: str, text: str, voice_settings: dict = None):
        url = f"{self.base_url}/text-to-speech/{voice_id}"
        data = {
            "text": text,
            "model_id": "eleven_monolingual_v1",
            "voice_settings": voice_settings or {
                "stability": settings.DEFAULT_STABILITY,
                "similarity_boost": settings.DEFAULT_SIMILARITY_BOOST
            }
        }
        async with httpx.AsyncClient() as client:
            response = await client.post(url, headers=self.headers, json=data)
            response.raise_for_status()
            return response.content

    async def clone_voice(self, name: str, description: str, files: list):
        url = f"{self.base_url}/voices/add"
        headers = self.headers.copy()
        del headers["Content-Type"] # Let httpx set multipart boundary
        
        files_data = [("files", (os.path.basename(f), open(f, "rb"), "audio/mpeg")) for f in files]
        data = {
            "name": name,
            "description": description
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(url, headers=headers, data=data, files=files_data)
            response.raise_for_status()
            return response.json()
