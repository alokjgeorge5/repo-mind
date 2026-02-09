import { GoogleGenAI, Type } from "@google/genai";
import { SystemDesign } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const SYSTEM_PROMPT = `
You are ENSO's Architect. 
Your goal: Take a user idea AND the provided research findings (real repos) to design a modern Open Source software architecture.

1. Identify the core components.
2. Select the BEST concrete Open Source tool/library for each. **Prioritize the tools found in the research findings.**
3. "The Why Engine": For every component, provide a 'tradeoff_analysis'.
   - Why this tool? (Cite specific features or star counts from research if available).
   - What was the runner-up?
   - Why did you reject the runner-up?

Output JSON:
{
  "concept": "A high-level analogy of how it works",
  "components": [
    { 
      "name": "Frontend", 
      "tool": "React + Vite", 
      "reason": "Chosen based on the 200k+ star count found in research.",
      "runnerUp": "Vue.js",
      "rejectionReason": "React's component model fits this specific complexity better."
    }
  ]
}
`;

export const architectSolution = async (userIdea: string, researchSummary: string = ""): Promise<SystemDesign> => {
  const model = "gemini-3-flash-preview";
  
  try {
    const contents = `
      User Idea: "${userIdea}"
      
      Research Findings (REAL GITHUB DATA):
      ${researchSummary}
      
      Design the architecture based on these findings.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            concept: { type: Type.STRING },
            components: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  tool: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  runnerUp: { type: Type.STRING },
                  rejectionReason: { type: Type.STRING }
                },
                required: ["name", "tool", "reason", "runnerUp", "rejectionReason"]
              }
            }
          },
          required: ["concept", "components"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No architecture generated");
    return JSON.parse(text) as SystemDesign;
  } catch (error) {
    console.error("Architect error:", error);
    throw error;
  }
};
