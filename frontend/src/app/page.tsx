"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Mic, Upload, Play, Download, Settings as SettingsIcon, 
  MessageSquare, Music, Loader2, Plus, CheckCircle2, AlertCircle, 
  Trash2, Headphones, Sparkles, Volume2, FastForward
} from "lucide-react";
import { voiceService } from "@/services/api";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Slider } from "@/components/ui/Slider";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

export default function VoiceModulePage() {
  const [mounted, setMounted] = useState(false);
  const [voices, setVoices] = useState<any[]>([]);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>("");
  const [text, setText] = useState<string>("");
  const [emotion, setEmotion] = useState<string>("neutral");
  const [pitch, setPitch] = useState<number>(1.0);
  const [speed, setSpeed] = useState<number>(1.0);
  const [tone, setTone] = useState<string>("neutral");
  const [audioUrl, setAudioUrl] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCloning, setIsCloning] = useState(false);
  const [cloningFiles, setCloningFiles] = useState<File[]>([]);
  const [cloneName, setCloneName] = useState("");
  const [cloneDesc, setCloneDesc] = useState("");
  const [backendOnline, setBackendOnline] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const checkStatus = async () => {
    try {
      await voiceService.getStatus();
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  };

  const fetchVoices = async () => {
    try {
      const data = await voiceService.getVoices();
      const voicesList = data.voices || [];
      setVoices(voicesList);
      if (voicesList.length > 0 && !selectedVoiceId) {
        setSelectedVoiceId(voicesList[0].voice_id);
      }
    } catch (err) {
      console.error("Failed to fetch voices:", err);
    }
  };

  useEffect(() => {
    setMounted(true);
    checkStatus();
    fetchVoices();
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  const handleGenerate = async () => {
    if (!text || !selectedVoiceId) return;
    setIsGenerating(true);
    const loadingToast = toast.loading("Generating high-quality speech...");
    try {
      const result = await voiceService.generateSpeech({
        text,
        voice_id: selectedVoiceId,
        emotion,
        pitch,
        speed,
        tone,
      });
      setAudioUrl(`http://localhost:8000${result.audio_url}`);
      toast.success("Speech generated successfully!", { id: loadingToast });
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to generate speech", { id: loadingToast });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClone = async () => {
    if (!cloneName || cloningFiles.length === 0) return;
    setIsCloning(true);
    const loadingToast = toast.loading("Cloning voice sample...");
    try {
      const result = await voiceService.cloneVoice(cloneName, cloneDesc, cloningFiles);
      await fetchVoices();
      setSelectedVoiceId(result.voice_id);
      setCloningFiles([]);
      setCloneName("");
      setCloneDesc("");
      toast.success("Voice cloned successfully!", { id: loadingToast });
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to clone voice", { id: loadingToast });
    } finally {
      setIsCloning(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Page Title Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-600">
            <Mic className="h-5 w-5" />
            <span className="text-sm font-bold uppercase tracking-wider">Voice Module</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Voice Synthesis & Cloning</h1>
          <p className="text-slate-500 max-w-2xl">
            Create ultra-realistic human voices using advanced AI. Clone your own voice or generate expressive speech with emotion-driven modulation.
          </p>
        </div>
        
        <div className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors shadow-sm",
          backendOnline ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"
        )}>
          <div className={cn("h-2 w-2 rounded-full", backendOnline ? "bg-green-500 animate-pulse" : "bg-red-500")} />
          {backendOnline ? "Engine Online" : "Engine Offline"}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Configuration Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Voice Selection */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Music className="h-4 w-4 text-blue-600" />
                Select Persona
              </CardTitle>
            </CardHeader>
            <CardContent>
                <select 
                  value={selectedVoiceId}
                  onChange={(e) => setSelectedVoiceId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer hover:bg-slate-100"
                >
                  {voices.length > 0 ? (
                    voices.map((v) => (
                      <option key={v.voice_id} value={v.voice_id}>{v.name}</option>
                    ))
                  ) : (
                    <option value="" disabled>No voices available</option>
                  )}
                </select>
            </CardContent>
          </Card>

          {/* Parameters */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <SettingsIcon className="h-4 w-4 text-blue-600" />
                Voice Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Emotion</label>
                  <select 
                    value={emotion}
                    onChange={(e) => setEmotion(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="neutral">Neutral</option>
                    <option value="happy">Happy</option>
                    <option value="sad">Sad</option>
                    <option value="angry">Angry</option>
                    <option value="excited">Excited</option>
                    <option value="calm">Calm</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Tone</label>
                  <select 
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="neutral">Standard</option>
                    <option value="formal">Professional</option>
                    <option value="casual">Friendly</option>
                  </select>
                </div>
              </div>

              <Slider label="Pitch" value={pitch} min="0.5" max="1.5" step="0.1" onChange={(e) => setPitch(parseFloat(e.target.value))} />
              <Slider label="Speed" value={speed} min="0.5" max="1.5" step="0.1" onChange={(e) => setSpeed(parseFloat(e.target.value))} />
            </CardContent>
          </Card>

          {/* Cloning Section */}
          <Card className="border-blue-100 bg-blue-50/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600" />
                Clone New Voice
              </CardTitle>
              <CardDescription>Instant cloning with small samples</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input 
                placeholder="Persona Name" 
                value={cloneName} 
                onChange={(e) => setCloneName(e.target.value)}
              />
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group border-2 border-dashed border-blue-200 rounded-xl p-4 text-center cursor-pointer hover:bg-blue-50 hover:border-blue-400 transition-all space-y-2 bg-white/50"
              >
                <div className="mx-auto h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Upload className="h-5 w-5 text-blue-600" />
                </div>
                <p className="text-xs font-medium text-slate-600">Upload voice samples</p>
                {cloningFiles.length > 0 && (
                  <p className="text-[10px] font-bold text-blue-600 uppercase tracking-tighter bg-blue-100 px-2 py-0.5 rounded-full inline-block">
                    {cloningFiles.length} file(s) selected
                  </p>
                )}
                <input type="file" multiple hidden ref={fileInputRef} onChange={(e) => e.target.files && setCloningFiles(Array.from(e.target.files))} accept="audio/*" />
              </div>
              <Button 
                className="w-full" 
                variant="primary" 
                onClick={handleClone} 
                isLoading={isCloning}
                disabled={!cloneName || cloningFiles.length === 0}
              >
                Start Cloning
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Generation Card */}
          <Card className="shadow-md">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                Text to Voice Synthesis
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <textarea 
                placeholder="Enter your script here. The AI will read it with natural pauses and emotional nuance..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full min-h-[300px] p-6 text-lg bg-transparent border-none focus:ring-0 outline-none resize-none placeholder:text-slate-300 font-sans leading-relaxed"
              />
              <div className="p-6 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-4 text-xs font-medium text-slate-400">
                  <span className="flex items-center gap-1"><FastForward className="h-3 w-3" /> Low Latency</span>
                  <span className="flex items-center gap-1"><Volume2 className="h-3 w-3" /> 44.1kHz High Fidelity</span>
                </div>
                <Button 
                  size="lg" 
                  className="px-10 shadow-lg shadow-blue-200" 
                  onClick={handleGenerate} 
                  isLoading={isGenerating}
                  disabled={!text || !selectedVoiceId}
                >
                  Generate Speech
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Output Card */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest ml-1">Synthesis Result</h3>
            {audioUrl ? (
              <Card className="border-green-100 bg-white overflow-visible">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="h-16 w-16 rounded-2xl bg-green-100 flex items-center justify-center shadow-inner shrink-0">
                      <Headphones className="h-8 w-8 text-green-600" />
                    </div>
                    <div className="flex-1 w-full space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900">Generated Master</p>
                          <p className="text-xs text-slate-500">MP3 Audio • High Fidelity</p>
                        </div>
                        <a 
                          href={audioUrl} 
                          download 
                          className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </a>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 shadow-sm">
                        <audio controls className="w-full h-10" key={audioUrl}>
                          <source src={audioUrl} type="audio/mpeg" />
                        </audio>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-20 text-center space-y-4 bg-slate-50/50">
                <div className="mx-auto h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center">
                  <Volume2 className="h-8 w-8 text-slate-300" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-slate-400">Ready to synthesize</p>
                  <p className="text-sm text-slate-400">Your generated audio will appear here in high quality.</p>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
