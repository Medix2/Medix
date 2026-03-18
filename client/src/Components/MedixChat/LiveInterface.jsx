import React, { useState, useCallback, useRef, useEffect } from 'react';
import { geminiService } from '../../services/geminiService';
import { useAudioCapture } from '../../hooks/useAudioCapture';

export default function LiveInterface() {
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const sessionRef = useRef(null);
    const audioContextRef = useRef(null);
    const nextStartTimeRef = useRef(0);

    const { startCapture, stopCapture } = useAudioCapture();

    const playAudioChunk = useCallback((base64Data) => {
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
        <div className="mlive-interface">
            <div className="mlive-header">
                <h3>🎙️ Voice Consultation</h3>
                <p>Speak naturally in Urdu or English to get instant guidance on your exam prep.</p>
            </div>

            <div className="mlive-mic-area">
                {isConnected && <div className="mlive-pulse-ring"></div>}
                <button
                    onClick={handleConnect}
                    disabled={isConnecting}
                    className={`mlive-mic-btn ${isConnected ? 'mlive-mic-active' : ''} ${isConnecting ? 'mlive-mic-connecting' : ''}`}
                >
                    {isConnecting ? '⏳' : isConnected ? '🛑' : '🎤'}
                </button>
            </div>

            <div className="mlive-controls">
                <button
                    onClick={() => setIsMuted(!isMuted)}
                    disabled={!isConnected}
                    className={`mlive-mute-btn ${isMuted ? 'mlive-muted' : ''}`}
                >
                    {isMuted ? '🔇' : '🔊'}
                </button>

                <div className="mlive-status">
                    <span className={`mlive-status-dot ${isConnected ? 'mlive-dot-live' : ''}`}></span>
                    <span className="mlive-status-text">
                        {isConnected ? 'Live Session Active' : 'Offline'}
                    </span>
                </div>
            </div>

            {!isConnected && !isConnecting && (
                <div className="mlive-hint">
                    ℹ️ Click the mic to start a real-time voice conversation with our AI coach.
                </div>
            )}
        </div>
    );
}
