import { GoogleGenAI, Type } from "@google/genai";
import { GeminiMovieInfo } from "../types";

const initGenAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

export const getVideoInfo = async (filename: string): Promise<GeminiMovieInfo | null> => {
  const ai = initGenAI();
  if (!ai) return null;

  try {
    const prompt = `Analyze this filename: "${filename}". If it looks like a movie or TV show, provide a JSON summary. If not, return null. Structure: title, year, genre, summary (short), rating (PG/R etc).`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            year: { type: Type.STRING },
            genre: { type: Type.STRING },
            summary: { type: Type.STRING },
            rating: { type: Type.STRING },
          },
          required: ["title", "summary"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as GeminiMovieInfo;
    }
    return null;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
};
