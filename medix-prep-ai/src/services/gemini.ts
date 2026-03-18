import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";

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

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not defined");
    }
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  createChat() {
    return this.ai.chats.create({
      model: "gemini-3.1-pro-preview",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
  }

  async connectLive(callbacks: {
    onopen?: () => void;
    onmessage: (message: LiveServerMessage) => void;
    onerror?: (error: any) => void;
    onclose?: () => void;
  }) {
    return this.ai.live.connect({
      model: "gemini-2.5-flash-native-audio-preview-09-2025",
      callbacks,
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
        },
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
  }
}

export const geminiService = new GeminiService();
