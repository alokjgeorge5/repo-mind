
import { GoogleGenAI, Type } from "@google/genai";
import { ProjectTask, Repository, VisionAnalysis } from '../types';
import { SYSTEM_INSTRUCTION_ORCHESTRATOR, SYSTEM_INSTRUCTION_WORKER, SYSTEM_INSTRUCTION_FINALIZER } from '../constants';
import { npmSearchToolDeclaration, githubSearchToolDeclaration, searchNPM, searchGitHub } from './tools';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Toggle this to true if you have the Python backend running
const USE_BACKEND = false;

// 0. VISION: Analyze UI Sketch
export const analyzeSketch = async (base64Image: string): Promise<VisionAnalysis> => {
    if (USE_BACKEND) {
        // Implementation requested for backend integration
        const response = await fetch('/api/vision/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: base64Image })
        });
        return response.json();
    }

    // Client-side Fallback (Default for Demo)
    const model = "gemini-3-flash-preview";
    try {
        const base64Data = base64Image.split(',')[1] || base64Image;
        const response = await ai.models.generateContent({
            model,
            contents: {
                parts: [
                    { inlineData: { mimeType: 'image/png', data: base64Data } },
                    { text: `Analyze this UI sketch/wireframe. 
                      Identify:
                      1. UI components (buttons, forms, cards, navigation)
                      2. User flow and interactions
                      3. Data requirements
                      4. Required backend services
                      Return valid JSON.` 
                    }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        components: { type: Type.ARRAY, items: { type: Type.STRING } },
                        userFlow: { type: Type.STRING },
                        backendNeeds: { type: Type.ARRAY, items: { type: Type.STRING } },
                        summary: { type: Type.STRING }
                    }
                }
            }
        });

        const text = response.text;
        if (!text) throw new Error("No vision analysis generated");
        return JSON.parse(text) as VisionAnalysis;
    } catch (error) {
        console.error("Vision Analysis failed:", error);
        throw error;
    }
}

// 0.5 GROUNDING: Deep Web Research
export const deepResearch = async (query: string): Promise<{ text: string, urls: string[] }> => {
    const model = "gemini-3-flash-preview";
    try {
        const response = await ai.models.generateContent({
            model,
            contents: `Research the following topic to find the best modern Open Source tools. Be specific. Query: "${query}"`,
            config: {
                tools: [{ googleSearch: {} }]
            }
        });

        const urls: string[] = [];
        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (chunks) {
            chunks.forEach((chunk: any) => {
                if (chunk.web?.uri) {
                    urls.push(chunk.web.uri);
                }
            });
        }
        
        return { text: response.text || "No results found.", urls: [...new Set(urls)] }; 
    } catch (error) {
        console.error("Deep research failed:", error);
        return { text: "Search unavailable.", urls: [] };
    }
}

// 1. MANAGER: Create the plan
export const orchestratePlan = async (userGoal: string, visionContext?: VisionAnalysis): Promise<ProjectTask[]> => {
  const model = "gemini-3-flash-preview";
  let promptContext = `User Goal: "${userGoal}"`;
  
  if (visionContext) {
      promptContext += `\n\nVisual Context from Sketch:\nDetected Components: ${visionContext.components.join(', ')}\nBackend Needs: ${visionContext.backendNeeds.join(', ')}\nSummary: ${visionContext.summary}`;
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `${promptContext}\n\nBreak this down into research tasks. If the goal implies finding specific libraries, create tasks for "Repo Hunter". If it implies general comparison or finding "best practices", create tasks for "Deep Research".`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_ORCHESTRATOR,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["title", "description"]
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No plan generated");
    
    const data = JSON.parse(text);
    return data.tasks.map((t: any) => ({
      ...t,
      id: crypto.randomUUID(),
      status: 'pending'
    }));
  } catch (error) {
    console.error("Orchestration failed:", error);
    throw error;
  }
};

// 2. WORKER: Execute a single task with Logging
export const executeTask = async (
    task: ProjectTask, 
    onLog?: (message: string) => void
): Promise<ProjectTask> => {
  const isDeepResearch = task.title.toLowerCase().includes("research") || task.description.toLowerCase().includes("compare") || task.description.toLowerCase().includes("best");

  if (isDeepResearch) {
      if (onLog) onLog(`>> Activating Deep Search for: ${task.title}`);
      const searchResult = await deepResearch(task.description);
      return {
          ...task,
          result: searchResult.text,
          groundingUrls: searchResult.urls,
          status: 'completed'
      };
  }

  const model = "gemini-3-flash-preview";
  let capturedRepos: Repository[] = [];
  
  try {
    const prompt = `
      Task: ${task.title}
      Details: ${task.description}
      
      Find specific libraries or tools to solve this. Use the tools provided.
    `;

    const result = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_WORKER,
        tools: [
          { functionDeclarations: [npmSearchToolDeclaration, githubSearchToolDeclaration] }
        ],
      }
    });

    let finalContent = "";
    const toolCalls = result.functionCalls;
    
    if (toolCalls && toolCalls.length > 0) {
        const toolResponses = await Promise.all(toolCalls.map(async (call) => {
            if (onLog) {
                const argsStr = Object.entries(call.args)
                    .map(([k, v]) => `${k}="${v}"`)
                    .join(', ');
                onLog(`>> Tool Invocation: ${call.name}(${argsStr})`);
            }

            let output;
            if (call.name === 'search_npm') {
                output = await searchNPM(call.args.query as string);
            } else if (call.name === 'search_github') {
                output = await searchGitHub(call.args.query as string, call.args.language as string);
                if (Array.isArray(output)) {
                    capturedRepos = [...capturedRepos, ...output];
                }
            }
            return {
                id: call.id,
                name: call.name,
                response: { result: output }
            };
        }));

        const response2 = await ai.models.generateContent({
            model,
            contents: [
                { role: 'user', parts: [{ text: prompt }] },
                { role: 'model', parts: result.candidates![0].content.parts },
                { role: 'user', parts: toolResponses.map(tr => ({
                    functionResponse: tr
                }))}
            ]
        });
        finalContent = response2.text || "Task completed.";
    } else {
        finalContent = result.text || "Task completed.";
    }

    return { 
        ...task, 
        result: finalContent, 
        repositories: capturedRepos, 
        status: 'completed' 
    };
  } catch (error) {
    console.error(`Task ${task.id} failed:`, error);
    return { ...task, result: "Failed to execute task.", status: 'failed' };
  }
};
