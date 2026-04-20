class EmotionVoiceMapper:
    @staticmethod
    def get_voice_settings(emotion: str, pitch: float = 1.0, speed: float = 1.0, tone: str = "neutral"):
        """
        Map emotion, pitch, speed, and tone to ElevenLabs voice settings.
        Note: ElevenLabs settings are 'stability' and 'similarity_boost'.
        We can also use 'style' and 'use_speaker_boost' in v2.
        """
        
        # Base settings
        settings = {
            "stability": 0.5,
            "similarity_boost": 0.75,
            "style": 0.0,
            "use_speaker_boost": True
        }
        
        # Emotion mapping (conceptual, as ElevenLabs models handle this via text context mostly)
        # But we can adjust stability and style for some effect.
        if emotion == "happy":
            settings["stability"] = 0.4
            settings["style"] = 0.2
        elif emotion == "sad":
            settings["stability"] = 0.8
            settings["style"] = 0.0
        elif emotion == "angry":
            settings["stability"] = 0.3
            settings["style"] = 0.5
        elif emotion == "excited":
            settings["stability"] = 0.35
            settings["style"] = 0.4
        elif emotion == "calm":
            settings["stability"] = 0.9
            settings["style"] = 0.1
            
        # Tone mapping
        if tone == "formal":
            settings["stability"] = 0.8
        elif tone == "casual":
            settings["stability"] = 0.5
            
        return settings

    @staticmethod
    def apply_prosody(text: str, emotion: str):
        """
        Add SSML-like cues or punctuation to influence ElevenLabs output.
        ElevenLabs is very sensitive to punctuation.
        """
        if emotion == "happy":
            return f"{text}!"
        elif emotion == "sad":
            return f"{text}..."
        elif emotion == "angry":
            return f"{text}."
        elif emotion == "excited":
            return f"Wow! {text}!!"
        return text
