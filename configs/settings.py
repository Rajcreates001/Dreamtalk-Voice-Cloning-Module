from pydantic_settings import BaseSettings
import os
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    ELEVENLABS_API_KEY: str = ""
    PLAYHT_USER_ID: str = ""
    PLAYHT_API_KEY: str = ""
    
    VOICE_OUTPUT_DIR: str = "assets/outputs"
    VOICE_CLONE_DIR: str = "assets/voices"
    
    # Default parameters
    DEFAULT_STABILITY: float = 0.5
    DEFAULT_SIMILARITY_BOOST: float = 0.75
    
    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
