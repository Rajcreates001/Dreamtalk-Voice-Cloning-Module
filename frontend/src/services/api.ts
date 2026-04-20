import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const voiceService = {
  getVoices: async () => {
    const response = await api.get('/voices');
    return response.data;
  },

  cloneVoice: async (name: string, description: string, files: File[]) => {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    files.forEach((file) => {
      formData.append('files', file);
    });

    const response = await api.post('/clone-voice', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  generateSpeech: async (data: {
    text: string;
    voice_id: string;
    emotion: string;
    pitch: number;
    speed: number;
    tone: string;
  }) => {
    const response = await api.post('/generate-voice', data);
    return response.data;
  },

  getStatus: async () => {
    const response = await api.get('/status');
    return response.data;
  },
};
