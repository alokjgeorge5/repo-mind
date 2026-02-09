import { GoogleGenAI, Type } from "@google/genai";
import { SystemDesign, SimulationResult } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const SYSTEM_PROMPT = `
You are a Chaos Engineer. 
Look at the provided System Design.
Simulate the following scenario: '10,000 users join instantly'.
Tell me:
1. What breaks first? (The weakest link)
2. How to fix it? (The mitigation strategy)

Output JSON:
{
  "scenario": "10,000 users join instantly",
  "failurePoint": "The single Postgres instance will lock up due to connection limits.",
  "solution": "Add a Redis Cache layer and implement connection pooling (PgBouncer)."
}
`;

export const runSimulation = async (design: SystemDesign): Promise<SimulationResult> => {
  const model = "gemini-3-flash-preview";
  
  try {
    const prompt = `
      System Design:
      Concept: ${design.concept}
      Components: ${design.components.map(c => `${c.name}: ${c.tool}`).join(', ')}
      
      Run the '10k User Surge' simulation.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scenario: { type: Type.STRING },
            failurePoint: { type: Type.STRING },
            solution: { type: Type.STRING }
          },
          required: ["scenario", "failurePoint", "solution"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No simulation results");
    return JSON.parse(text) as SimulationResult;
  } catch (error) {
    console.error("Simulation error:", error);
    // Fallback in case of error
    return {
        scenario: "10,000 users join instantly",
        failurePoint: "Analysis unavailable.",
        solution: "Check system manually."
    };
  }
};
