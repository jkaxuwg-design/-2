
import { GoogleGenAI } from "@google/genai";
import { FALLBACK_ROASTS } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateRoast = async (userInput: string): Promise<string> => {
  const effectiveInput = userInput.trim() || "（无声的尖叫）";

  try {
    const modelId = 'gemini-3-flash-preview';
    
    const systemInstruction = `
Identity: A brutal, digital truth-teller. Minimalist, high-impact, violent imagery.
Goal: Respond to workplace rants with "Nuclear Damage".

Constraints:
1. Max 15 words. Keep it punchy.
2. No polite words. Use aggressive, industrial, or cynical metaphors.
3. If input is Chinese, reply in Chinese (No English).
4. Tone: Like a heavyweight boxer delivering a knockout blow.

Example CN:
User: 老板画饼
AI: 那饼大得能把你全家埋了，建议直接盖在他墓碑上。

Example EN:
User: I hate Mondays
AI: Monday is a digital parasite feeding on your remaining sanity. Delete it.
`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: `用户吐槽："${effectiveInput}"。瞬间回怼！`, 
      config: {
        systemInstruction: systemInstruction,
        temperature: 1.2, 
        maxOutputTokens: 100,
        thinkingConfig: { thinkingBudget: 0 },
      }
    });

    const text = response.text;
    return text?.trim() || FALLBACK_ROASTS[Math.floor(Math.random() * FALLBACK_ROASTS.length)];

  } catch (error) {
    return FALLBACK_ROASTS[Math.floor(Math.random() * FALLBACK_ROASTS.length)];
  }
};

export const translateRoast = async (text: string): Promise<string> => {
  return text; // Simplified for the new minimalist UI
};
