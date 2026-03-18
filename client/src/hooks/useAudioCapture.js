import { useState, useEffect, useCallback, useRef } from 'react';

export function useAudioCapture() {
    const [isCapturing, setIsCapturing] = useState(false);
    const audioContextRef = useRef(null);
    const streamRef = useRef(null);
    const processorRef = useRef(null);

    const startCapture = useCallback(async (onAudioData) => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const audioContext = new AudioContext({ sampleRate: 16000 });
            audioContextRef.current = audioContext;

            const source = audioContext.createMediaStreamSource(stream);
            const processor = audioContext.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const pcmData = new Int16Array(inputData.length);
                for (let i = 0; i < inputData.length; i++) {
                    pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
                }

                const buffer = pcmData.buffer;
                const binary = String.fromCharCode(...new Uint8Array(buffer));
                const base64 = btoa(binary);
                onAudioData(base64);
            };

            source.connect(processor);
            processor.connect(audioContext.destination);
            setIsCapturing(true);
        } catch (err) {
            console.error('Error accessing microphone:', err);
            throw err;
        }
    }, []);

    const stopCapture = useCallback(() => {
        if (processorRef.current) {
            processorRef.current.disconnect();
            processorRef.current = null;
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setIsCapturing(false);
    }, []);

    useEffect(() => {
        return () => stopCapture();
    }, [stopCapture]);

    return { startCapture, stopCapture, isCapturing };
}
