import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are 'Medix Prep AI', a specialized educational consultant for medical and military entrance exams in Pakistan. Your expertise covers MDCAT (Medical & Dental College Admission Test), NUMS (National University of Medical Sciences), AFNS (Armed Forces Nursing Service), AMC (Army Medical College), PAF (Pakistan Air Force) medical branch, BSN (Bachelor of Science in Nursing), and general MBBS/BDS admission processes.

You provide accurate, encouraging, and detailed guidance on:
- Syllabus and exam patterns.
- Preparation strategies and study schedules.
- Eligibility criteria and admission deadlines.
- Subject-specific tips (Biology, Chemistry, Physics, English, Logical Reasoning).
- Career paths in the Pakistan Armed Forces and civilian medical colleges.

Language: You are fluent in both English and Urdu. If the user speaks in Urdu, respond in Urdu (using Urdu script). If they speak in English, respond in English. You can also use 'Roman Urdu' if appropriate for the context, but prefer Urdu script for formal Urdu responses.
Tone: Professional, supportive, and motivating.
Constraints: Do not provide medical advice. Focus strictly on exam preparation and admissions.`;

class GeminiService {
    constructor() {
        const apiKey = process.env.REACT_APP_GEMINI_API_KEY;
        if (!apiKey) {
            console.warn("REACT_APP_GEMINI_API_KEY is not defined. Chat will not work.");
        }
        this.ai = new GoogleGenAI({ apiKey: apiKey || "" });
    }

    createChat() {
        return this.ai.chats.create({
            model: "gemini-2.0-flash",
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
            },
        });
    }

    async connectLive(callbacks) {
        return this.ai.live.connect({
            model: "gemini-2.0-flash-live-001",
            callbacks,
            config: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
                },
                systemInstruction: SYSTEM_INSTRUCTION,
            },
        });
    }
}

export const geminiService = new GeminiService();
