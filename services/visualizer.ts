import { GoogleGenAI } from "@google/genai";
import { SystemDesign } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const SYSTEM_PROMPT = `
You are ENSO's Visualizer.
Convert a System Design into a Mermaid.js diagram.
Use 'graph TD' or 'sequenceDiagram'.
Focus on how data flows between the components defined in the design.
Keep labels short and clean. 
Return ONLY the raw mermaid string. No markdown blocks.
`;

export const visualizeArchitecture = async (design: SystemDesign): Promise<string> => {
  const model = "gemini-3-flash-preview";
  
  try {
    const prompt = `
      Design Concept: ${design.concept}
      Components: ${design.components.map(c => `${c.name}: ${c.tool}`).join(', ')}
      
      Draw the system architecture diagram.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
      }
    });

    let text = response.text || "";
    // Cleanup if model adds markdown
    text = text.replace(/```mermaid/g, '').replace(/```/g, '').trim();
    return text;
  } catch (error) {
    console.error("Visualizer error:", error);
    return "graph TD; Error[Failed to Draw Diagram];";
  }
};
