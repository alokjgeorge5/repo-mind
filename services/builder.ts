
import { GoogleGenAI, Type } from "@google/genai";
import { SystemDesign, GeneratedFile } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const USE_BACKEND = false;

// 1. GENERATOR
const GENERATOR_PROMPT = `
You are ENSO's Senior Developer.
Generate a specific file for the project.
Ensure high quality, error-free code.
`;

const VERIFIER_PROMPT = `
You are a Code Reviewer.
Check the provided code for syntax errors, missing imports, or logic flaws.
If it is correct, return "CORRECT".
If it has errors, explain the errors briefly.
`;

// Helper to generate a single file
export const generateFile = async (filename: string, purpose: string, stack: string, context: string): Promise<string> => {
    const model = "gemini-3-flash-preview";
    const response = await ai.models.generateContent({
        model,
        contents: `Project Context: ${context}\n\nTask: Generate the file '${filename}'.\nPurpose: ${purpose}\nTech Stack: ${stack}\n\nReturn only the raw code content.`,
        config: { systemInstruction: GENERATOR_PROMPT }
    });
    let text = response.text || "";
    // Clean markdown
    text = text.replace(/```[a-z]*\n/g, '').replace(/```/g, '').trim();
    return text;
};

// Helper to verify code
export const verifyCode = async (filename: string, code: string): Promise<{ valid: boolean, critique: string }> => {
    const model = "gemini-3-flash-preview";
    const response = await ai.models.generateContent({
        model,
        contents: `File: ${filename}\nCode:\n${code}\n\nReview this code. Is it valid and runnable?`,
        config: { systemInstruction: VERIFIER_PROMPT }
    });
    const text = response.text || "";
    if (text.includes("CORRECT")) return { valid: true, critique: "" };
    return { valid: false, critique: text };
};

// Main Marathon Builder
export const buildStarterKit = async (
    design: SystemDesign, 
    onLog: (msg: string) => void
): Promise<GeneratedFile[]> => {
    
    if (USE_BACKEND) {
        onLog("Connecting to Build Server...");
        const response = await fetch('/api/builder/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ design })
        });
        return response.json();
    }

    // Client-side Fallback
    const filesToGenerate = [
        { name: 'package.json', purpose: 'Dependency management', stack: 'Node.js/JSON' },
        { name: 'README.md', purpose: 'Documentation and setup', stack: 'Markdown' },
        { name: 'App.tsx', purpose: 'Main entry component structure', stack: 'React/TypeScript' }
    ];

    const generatedFiles: GeneratedFile[] = [];
    const context = `Concept: ${design.concept}. Stack: ${design.components.map(c => c.tool).join(', ')}`;

    for (const fileReq of filesToGenerate) {
        onLog(`Generating ${fileReq.name}...`);
        
        let attempts = 0;
        let isValid = false;
        let content = "";
        let critique = "";

        while (attempts < 2 && !isValid) {
            if (attempts > 0) onLog(`Fixing ${fileReq.name} (Attempt ${attempts + 1})...`);
            
            // Generate (pass critique if retrying)
            content = await generateFile(
                fileReq.name, 
                fileReq.purpose + (critique ? `\n\nPrevious Errors to Fix: ${critique}` : ""), 
                fileReq.stack, 
                context
            );

            onLog(`Verifying ${fileReq.name}...`);
            const verification = await verifyCode(fileReq.name, content);
            
            if (verification.valid) {
                isValid = true;
                onLog(`${fileReq.name} passed verification check. ✓`);
            } else {
                onLog(`Issues found in ${fileReq.name}: ${verification.critique.slice(0, 50)}...`);
                critique = verification.critique;
                attempts++;
            }
        }

        generatedFiles.push({
            name: fileReq.name,
            language: fileReq.stack.split('/')[1]?.toLowerCase() || 'text',
            content: content,
            status: isValid ? 'verified' : 'fixed'
        });
    }

    return generatedFiles;
};
