import { useState, useCallback, useRef, useEffect } from 'react';
import { geminiService } from '../services/gemini';
import { useAudioCapture } from '../hooks/useAudioCapture';
import { Mic, MicOff, Volume2, VolumeX, Loader2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function LiveInterface() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState<string>('');
  const [modelTranscript, setModelTranscript] = useState<string>('');
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);

  const { startCapture, stopCapture, isCapturing } = useAudioCapture();

  const playAudioChunk = useCallback((base64Data: string) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext({ sampleRate: 24000 });
    }

    const binary = atob(base64Data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    const pcmData = new Int16Array(bytes.buffer);
    const floatData = new Float32Array(pcmData.length);
    for (let i = 0; i < pcmData.length; i++) {
      floatData[i] = pcmData[i] / 0x7FFF;
    }

    const buffer = audioContextRef.current.createBuffer(1, floatData.length, 24000);
    buffer.getChannelData(0).set(floatData);

    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);

    const startTime = Math.max(audioContextRef.current.currentTime, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;
  }, []);

  const handleConnect = async () => {
    if (isConnected) {
      sessionRef.current?.close();
      stopCapture();
      setIsConnected(false);
      return;
    }

    setIsConnecting(true);
    try {
      const session = await geminiService.connectLive({
        onopen: () => {
          setIsConnected(true);
          setIsConnecting(false);
          startCapture((base64) => {
            if (!isMuted) {
              session.sendRealtimeInput({
                media: { data: base64, mimeType: 'audio/pcm;rate=16000' }
              });
            }
          });
        },
        onmessage: (message) => {
          if (message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
            playAudioChunk(message.serverContent.modelTurn.parts[0].inlineData.data);
          }
          if (message.serverContent?.interrupted) {
            // Handle interruption if needed
            nextStartTimeRef.current = 0;
          }
        },
        onerror: (err) => {
          console.error('Live API error:', err);
          setIsConnected(false);
          setIsConnecting(false);
        },
        onclose: () => {
          setIsConnected(false);
          setIsConnecting(false);
          stopCapture();
        }
      });
      sessionRef.current = session;
    } catch (err) {
      console.error('Failed to connect to Live API:', err);
      setIsConnecting(false);
    }
  };

  useEffect(() => {
    return () => {
      sessionRef.current?.close();
      stopCapture();
    };
  }, [stopCapture]);

  return (
    <div className="flex flex-col items-center justify-center h-full bg-slate-900 text-white p-6 space-y-8">
      <div className="text-center space-y-2">
        <h3 className="text-xl font-semibold text-indigo-400">Voice Consultation</h3>
        <p className="text-sm text-slate-400 max-w-xs mx-auto">
          Speak naturally in Urdu or English to get instant guidance on your exam prep.
        </p>
      </div>

      <div className="relative flex items-center justify-center">
        <AnimatePresence>
          {isConnected && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 0.2 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="absolute w-48 h-48 bg-indigo-500 rounded-full blur-3xl"
            />
          )}
        </AnimatePresence>

        <button
          onClick={handleConnect}
          disabled={isConnecting}
          className={cn(
            "relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl",
            isConnected 
              ? "bg-red-500 hover:bg-red-600 scale-110" 
              : "bg-indigo-600 hover:bg-indigo-700 hover:scale-105",
            isConnecting && "opacity-50 cursor-not-allowed"
          )}
        >
          {isConnecting ? (
            <Loader2 className="w-10 h-10 animate-spin" />
          ) : isConnected ? (
            <MicOff className="w-10 h-10" />
          ) : (
            <Mic className="w-10 h-10" />
          )}
        </button>
      </div>

      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setIsMuted(!isMuted)}
            disabled={!isConnected}
            className={cn(
              "p-3 rounded-full transition-colors",
              isMuted ? "bg-red-500/20 text-red-400" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            )}
          >
            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
          
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-full border border-slate-700">
            <div className={cn(
              "w-2 h-2 rounded-full",
              isConnected ? "bg-emerald-500 animate-pulse" : "bg-slate-600"
            )} />
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              {isConnected ? "Live Session Active" : "Offline"}
            </span>
          </div>
        </div>

        {!isConnected && !isConnecting && (
          <div className="flex items-start gap-2 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-lg text-xs text-indigo-300 max-w-xs">
            <Info size={14} className="shrink-0 mt-0.5" />
            <p>Click the mic to start a real-time voice conversation with our AI coach.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
